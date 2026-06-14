"use client";

import { getSavedAccountFeeAsync } from "@/app/api/FeeActions";
import { cancelRefund, reverseTransaction } from "@/app/api/TransactionActions";
import { SetStepDispatcher } from "@/components/ProgressTracker/ProgressTracker.types";
import { useReversalTypeToNames } from "@/hooks/useReversalTypeToNames";
import { IMerchantTransactionReversalConfigurations } from "@/types/configurations/IMerchantTransactionReversalConfigurations";
import { Gateway } from "@/types/enums/Gateway";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ProgressState } from "@/types/enums/ProgressState";
import { ReversalType } from "@/types/enums/ReversalType";
import { TransactionType } from "@/types/enums/TransactionType";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { TransactionReversalDetail } from "@/types/Transaction.types";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { and, defaultTo, equals, gt, head, not } from "ramda";
import { useMemo, useRef, useState } from "react";
import ReversalAmounts from "./ReversalAmounts";
import ReversalDetails from "./ReversalDetails";
import ReversalReview from "./ReversalReview";
import {
  IPaymentReversal,
  IReversalDetails,
  IReversalFormAmounts,
} from "./TransactionReversal.types";
import TransactionReversalProcessingModal from "./TransactionReversalProcessingModal";

const isAReversal = equals(TransactionType.Reversal);
const canBePartiallyReversed = (
  transactionType: TransactionType,
  gateway: Gateway
) => {
  return and(
    not(isAReversal(transactionType)),
    not(equals(gateway, Gateway.POSGatewayDebitSale))
  );
};

const performReversal = async (
  merchantName: string,
  reversalDetails: IPaymentReversal,
  transactionType: TransactionType
) => {
  if (isAReversal(transactionType)) {
    return await cancelRefund(merchantName, {
      transactionId: reversalDetails.transactionId,
      reason: reversalDetails.reason,
    });
  } else {
    return await reverseTransaction(merchantName, reversalDetails);
  }
};

export default function TransactionReversalContent({
  merchantConfiguration,
  reversalType,
  transaction,
  step,
  setStep,
}: {
  merchantConfiguration: IMerchantTransactionReversalConfigurations;
  reversalType: ReversalType;
  transaction: TransactionReversalDetail;
  step: number;
  setStep: SetStepDispatcher;
}) {
  const [reversalDetails, setReversalDetails] = useState<IPaymentReversal>({
    transactionId: transaction.transactionId,
    baseAmountToRefund: isAReversal(transaction.transactionType)
      ? transaction.amount
      : transaction.netAmount,
    expectedFeeAmountToRefund: isAReversal(transaction.transactionType)
      ? transaction.feeAmount
      : transaction.netFeeAmount,
    reason: "",
    bills: transaction.billTransactions.map((b, i) => ({
      id: `${b.billTypeName}-${i}`,
      amount: b.netAmount ?? b.amount,
      amountToRefund: (b.netAmount ?? b.amount).toString(),
      billTypeName: b.billTypeName,
      id1: b.id1,
      id2: b.id2,
      id3: b.id3,
      id4: b.id4,
    })),
  } as IPaymentReversal);
  const [processingModalOpen, setProcessingModalOpen] = useState(false);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [errorMessage, setErrorMessage] = useState("");
  const params = useParams<TransactionRoute>();
  const cachedReversalType = useRef(reversalType);
  const reversalTypeName = useReversalTypeToNames(cachedReversalType.current);
  const reversalTypeNameLower = useMemo(
    () => reversalTypeName.toLowerCase(),
    [reversalTypeName]
  );
  const showBillsSection = useMemo(
    () =>
      and(
        gt(
          transaction.billTransactions.filter((b) => (b.netAmount ?? 0) > 0)
            .length,
          1
        ),
        not(equals(transaction.netAmount, reversalDetails.baseAmountToRefund))
      ),
    [
      transaction.billTransactions,
      transaction.netAmount,
      reversalDetails.baseAmountToRefund,
    ]
  );
  const allowPartialReversal = useMemo(
    () =>
      canBePartiallyReversed(
        transaction.transactionType,
        head(transaction.authorizations)?.gateway ?? Gateway.Other
      ),
    [transaction.authorizations, transaction.transactionType]
  );

  const handleAmountsSubmitted = async (values: IReversalFormAmounts) => {
    const baseAmountToRefund = Number(values.baseAmountToRefund);
    const baseAmountDifference = transaction.netAmount - baseAmountToRefund;
    let feeAmountToRefund = defaultTo(transaction.netFeeAmount)(
      Number(values.feeAmountToRefund)
    );

    if (
      !merchantConfiguration.allowDynamicFeeRefunds &&
      gt(baseAmountDifference, 0)
    ) {
      const result = await getSavedAccountFeeAsync(
        {
          paymentMethod:
            head(transaction.authorizations)?.paymentMethod ??
            PaymentMethod.Unassigned,
          baseAmount: transaction.netAmount - baseAmountToRefund,
          language: 1,
        },
        params.merchant
      );

      if (result.isSuccessful) {
        feeAmountToRefund =
          transaction.netFeeAmount - (result.convenienceFee ?? 0);
      }
    }

    setReversalDetails((details) => ({
      ...details,
      baseAmountToRefund: baseAmountToRefund,
      expectedFeeAmountToRefund: feeAmountToRefund,
      bills: equals(baseAmountToRefund, transaction.netAmount)
        ? details.bills
        : gt(
              transaction.billTransactions.filter((b) =>
                gt(b.netAmount ?? b.amount, 0)
              ).length,
              1
            )
          ? details.bills.map((b) => ({ ...b, amountToRefund: "0" }))
          : details.bills.map((b) => ({
              ...b,
              amountToRefund: gt(b.amount, 0)
                ? baseAmountToRefund.toString()
                : "0",
            })),
    }));
    setStep(1);
  };

  const handleDetailsSubmitted = (values: IReversalDetails) => {
    setReversalDetails((details) => ({
      ...details,
      bills: values.bills,
      reason: values.reason,
    }));
    setStep(2);
  };

  const handleTransactionReversal = async () => {
    setProcessingModalOpen(true);
    setProgressState(ProgressState.InProgress);

    const result = await performReversal(
      params.merchant,
      reversalDetails,
      transaction.transactionType
    );

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(
        result.message ??
          `An error occurred while attempting to ${reversalTypeNameLower} your transaction.`
      );
    }
  };

  return (
    <>
      {step === 0 ? (
        <ReversalAmounts
          allowsDynamicFeeRefunds={merchantConfiguration.allowDynamicFeeRefunds}
          canBePartiallyReversed={allowPartialReversal}
          chargeFees={merchantConfiguration.chargeConvenienceFee}
          baseAmount={transaction.netAmount}
          feeAmount={transaction.netFeeAmount}
          baseAmountToRefund={
            reversalDetails.baseAmountToRefund?.toString() ?? "0"
          }
          feeAmountToRefund={
            reversalDetails.expectedFeeAmountToRefund?.toString() ?? "0"
          }
          reversalTypeName={reversalTypeName}
          onSubmit={handleAmountsSubmitted}
          footer={
            <VegaFlex direction="row" gap="size-12" justifyContent="end">
              <VegaButton
                label="Next"
                icon="fa-regular fa-chevron-right"
                iconAlign="right"
                type="submit"
              ></VegaButton>
            </VegaFlex>
          }
        />
      ) : null}
      {step === 1 ? (
        <ReversalDetails
          baseAmountToRefund={reversalDetails.baseAmountToRefund ?? 0}
          bills={reversalDetails.bills}
          defaultReason={reversalDetails.reason}
          reversalTypeName={reversalTypeName}
          showBillsSection={showBillsSection}
          onSubmit={handleDetailsSubmitted}
          footer={
            <VegaFlex gap="size-12" justifyContent="space-between">
              <VegaFlex gap="size-12" justifyContent="end">
                <VegaButton
                  variant="secondary"
                  label="Back"
                  icon="fa-regular fa-chevron-left"
                  onVegaClick={() => setStep(0)}
                />
                <VegaButton
                  label="Next"
                  icon="fa-regular fa-chevron-right"
                  iconAlign="right"
                  type="submit"
                ></VegaButton>
              </VegaFlex>
            </VegaFlex>
          }
        />
      ) : null}
      {step === 2 ? (
        <ReversalReview
          baseAmountToRefund={reversalDetails.baseAmountToRefund ?? 0}
          chargeFees={merchantConfiguration.chargeConvenienceFee}
          feeAmountToRefund={reversalDetails.expectedFeeAmountToRefund ?? 0}
          bills={reversalDetails.bills}
          reversalTypeName={reversalTypeName}
          showBillsSection={showBillsSection}
          footer={
            <VegaFlex gap="size-12" justifyContent="end">
              <VegaButton
                variant="secondary"
                label="Back"
                icon="fa-regular fa-chevron-left"
                onVegaClick={() => setStep(1)}
              />
              <VegaButton
                label={`${reversalTypeName} Transaction`}
                onVegaClick={handleTransactionReversal}
              ></VegaButton>
            </VegaFlex>
          }
        />
      ) : null}
      {processingModalOpen ? (
        <TransactionReversalProcessingModal
          open={processingModalOpen}
          errorMessage={errorMessage}
          progressState={progressState}
          reversalTypeName={reversalTypeName}
          close={() => setProcessingModalOpen(false)}
          onTryAgain={handleTransactionReversal}
        />
      ) : null}
    </>
  );
}
