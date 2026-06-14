"use client";

import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import EmailReceiptModal from "@/components/Payment/Receipt/Email/EmailReceiptModal";
import { ReceiptContext } from "@/contexts/ReceiptContext";
import { simpleHash } from "@/extensions/StringExtensions";
import { useReversalTypeToNames } from "@/hooks/useReversalTypeToNames";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { Gateway } from "@/types/enums/Gateway";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ReversalCode } from "@/types/enums/ReversalCode";
import { ReversalType } from "@/types/enums/ReversalType";
import { Role } from "@/types/enums/Role";
import { TransactionType } from "@/types/enums/TransactionType";
import { ReceiptResponse } from "@/types/ReceiptResponse";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import {
  IBillTransaction,
  ITransactionDetail,
  ITransactionEvent,
} from "@/types/Transaction.types";
import {
  VegaBanner,
  VegaBox,
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaCard,
  VegaFlex,
  VegaTabGroup,
  VegaTabGroupPanel,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { all, and, equals, head, includes, last, not, or, T } from "ramda";
import { ReactNode, useMemo, useRef, useState } from "react";
import BillDetailCard from "../Common/BillDetailCard/BillDetailCard";
import AuthorizationCard from "./AuthorizationCard";
import PayorCard from "./PayorCard";
import TransactionAmountCard from "./TransactionAmountCard";
import TransactionEventCard from "./TransactionEventCard";
import TransactionHeader from "./TransactionHeader";

const generateBillHash = (bill: IBillTransaction, index: number) => {
  return simpleHash(
    [
      index.toString(),
      bill.billTypeName,
      bill.id1,
      bill.id2 ?? "",
      bill.id3 ?? "",
      bill.id4 ?? "",
      bill.amount.toString(),
    ].join("")
  );
};
const equalsZero = equals(0);
const isAReversal = equals(TransactionType.Reversal);
const isPaymentOrDisbursement = (transactionType: TransactionType) =>
  or(
    equals(TransactionType.Payment, transactionType),
    equals(TransactionType.Disbursement, transactionType)
  );
const isReversalTypeNone = (reversalType: ReversalType) =>
  equals(ReversalType.None, reversalType);
const isDualAuthAch = (
  paymentMethod: PaymentMethod,
  authorizationCount: number
) =>
  and(equals(paymentMethod, PaymentMethod.ACH), equals(authorizationCount, 2));
const isFullyReversed = (
  amount: number,
  feeAmount: number,
  authorizationCount: number,
  paymentMethod: PaymentMethod
) =>
  and(
    equalsZero(amount),
    not(
      and(
        equalsZero(feeAmount),
        isDualAuthAch(paymentMethod, authorizationCount)
      )
    )
  );
const cashierPlusRefundingTransaction = (
  userRole: Role,
  reversalType: ReversalType
) =>
  and(
    equals(Role.CashierPlus, userRole),
    equals(ReversalType.Return, reversalType)
  );
const refundingPinDebitTransaction = (
  reversalType: ReversalType,
  gateway: Gateway
) =>
  and(
    equals(ReversalType.Return, reversalType),
    equals(Gateway.POSGatewayDebitSale, gateway)
  );
const reversingAReversal = (
  transactionType: TransactionType,
  reversalType: ReversalType
) =>
  and(equals(reversalType, ReversalType.Return), isAReversal(transactionType));
const isInRole = (userRole: Role) =>
  includes(userRole, [
    Role.CashierPlus,
    Role.AdvancedCashier,
    Role.MerchantAdmin,
    Role.ReportingAdvancedCashier,
    Role.GroupAdmin,
  ]);
const reversalIsACredit = (
  transactionType: TransactionType,
  reversalCode: ReversalCode | null
) => and(isAReversal(transactionType), equals(reversalCode, ReversalCode.Crdt));

const canReverseTransaction = (
  authorizationCount: number,
  paymentMethod: PaymentMethod,
  reversalType: ReversalType,
  reversalCode: ReversalCode | null,
  transactionType: TransactionType,
  userRole: Role,
  gateway: Gateway,
  amount: number,
  feeAmount: number
) => {
  return all<boolean>(equals<boolean>(T()), [
    isInRole(userRole),
    not(isReversalTypeNone(reversalType)),
    not(isFullyReversed(amount, feeAmount, authorizationCount, paymentMethod)),
    not(cashierPlusRefundingTransaction(userRole, reversalType)),
    not(refundingPinDebitTransaction(reversalType, gateway)),
    not(reversingAReversal(transactionType, reversalType)),
    or(
      not(isAReversal(transactionType)),
      reversalIsACredit(transactionType, reversalCode)
    ),
  ]);
};

export default function TransactionDetailsContent({
  transaction,
  reversalType,
  receipt,
  userRole,
  invertBackground = false,
  headerSlotRender,
  onCancel,
}: {
  transaction: ITransactionDetail;
  reversalType: ReversalType;
  receipt: ReceiptResponse;
  userRole: Role;
  invertBackground?: boolean;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onCancel: VoidFunction;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const firstTransactionEvent = useRef<ITransactionEvent | null>(null);
  const reversalTypeLabel = useReversalTypeToNames(reversalType);
  const params = useParams<TransactionRoute>();
  const { push } = useRouter();
  const showReversalButton = useMemo(
    () =>
      canReverseTransaction(
        transaction.authorizations.length,
        head(transaction.authorizations)?.paymentMethod ??
          PaymentMethod.Unassigned,
        reversalType,
        transaction.reversalCode,
        transaction.transactionType,
        userRole,
        head(transaction.authorizations)?.gateway ?? Gateway.Other,
        isAReversal(transaction.transactionType)
          ? transaction.amount
          : transaction.netAmount,
        isAReversal(transaction.transactionType)
          ? transaction.feeAmount
          : transaction.netFeeAmount
      ),
    [
      reversalType,
      transaction.amount,
      transaction.authorizations,
      transaction.feeAmount,
      transaction.netAmount,
      transaction.netFeeAmount,
      transaction.reversalCode,
      transaction.transactionType,
      userRole,
    ]
  );
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);

  if (firstTransactionEvent.current === null) {
    firstTransactionEvent.current =
      last(transaction.transactionEvents ?? []) ?? null;
  }

  const handleFileDownload = () => {
    const fileName = isAReversal(transaction.transactionType)
      ? `Reversal_Receipt_${params.id}`
      : `Transaction_Receipt_${params.id}`;

    const downloadLink = document.createElement("a");
    downloadLink.href = `data:application/pdf;base64,${receipt?.pdfContents}`;
    downloadLink.download = fileName;
    downloadLink.click();
  };

  const handlePrint = async () => {
    const printJs = (await import("print-js")).default;
    printJs({
      printable: receipt?.pdfContents,
      type: "pdf",
      base64: true,
    });
  };

  const handleActionsButtonClicked = async (key: string) => {
    if (equals("print", key)) {
      handlePrint();
    } else if (equals("email", key)) {
      setReceiptModalOpen(true);
    } else if (equals("download", key)) {
      handleFileDownload();
    } else if (equals("resend")) {
      //todo: implement resend data post logic
    }
  };

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeaderWithBackButton
              textPrimary="View Transaction"
              textSecondary="View a transaction and take actions."
              onClick={onCancel}
            />
          )
        : null}
      {transaction.originalTransactionId ? (
        <VegaBox padding={{ bottom: "size-20" }}>
          <VegaBanner
            content="This transaction is a reversal"
            actionButtons={[{ label: "View Original Transaction" }]}
            showCloseButton={false}
            onVegaActionButtonClick={() =>
              push(
                `/${params.merchant}/transactions/history/${transaction.originalTransactionId}/details`
              )
            }
          />
        </VegaBox>
      ) : null}
      {and(
        isPaymentOrDisbursement(transaction.transactionType),
        not(equals(transaction.totalAmount, transaction.totalNetAmount))
      ) ? (
        <VegaBox padding={{ bottom: "size-20" }}>
          <VegaBanner
            content={`This transaction has been ${
              equalsZero(transaction.totalNetAmount) ? "fully" : "partially"
            } reversed. View the reversal section for more information.`}
            showCloseButton={false}
          />
        </VegaBox>
      ) : null}
      <VegaFlex direction="col" gap="size-20">
        <VegaFlex gap="size-20" direction="col">
          <VegaCard
            padding="size-24"
            variant="border"
            backgroundColor={invertBackground ? "bg-secondary" : "bg-primary"}
          >
            <VegaFlex direction="col" gap="size-16">
              <TransactionHeader
                application={transaction.application}
                createByUserName={transaction.createdByUserName}
                transactionDate={
                  transaction.transactionDate ?? new Date().toISOString()
                }
                transactionId={transaction.transactionId ?? 0}
                transactionType={
                  transaction.transactionType ?? TransactionType.Unknown
                }
              />
              <TransactionAmountCard
                amount={transaction.amount ?? 0}
                feeAmount={transaction.feeAmount ?? 0}
                totalAmount={transaction.totalAmount ?? 0}
                totalNetAmount={transaction.totalNetAmount ?? 0}
                transactionType={transaction.transactionType}
              />
              <VegaTabGroup
                tabItems={transaction.billTransactions.map((b, i) => ({
                  label: b.billTypeName,
                  dataTarget: `bill-${generateBillHash(b, i)}`,
                }))}
                variant="secondary"
              >
                {transaction.billTransactions.map((b, i) => {
                  const billHash = generateBillHash(b, i);

                  return (
                    <VegaTabGroupPanel key={billHash} id={`bill-${billHash}`}>
                      <BillDetailCard billTransaction={b} />
                    </VegaTabGroupPanel>
                  );
                })}
              </VegaTabGroup>
              <PayorCard payor={transaction.payor} />
              <VegaTabGroup
                tabItems={transaction.authorizations.map((a) => ({
                  label: `${
                    a.authorizationType === AuthorizationType.Base
                      ? "Base"
                      : "Fee"
                  } Auth`,
                  dataTarget: `authorization-${a.authorizationType}`,
                }))}
                variant="secondary"
              >
                {transaction.authorizations.map((a) => (
                  <VegaTabGroupPanel
                    key={a.authorizationType}
                    id={`authorization-${a.authorizationType}`}
                  >
                    <AuthorizationCard
                      key={a.authorizationType}
                      authorization={a}
                    />
                  </VegaTabGroupPanel>
                ))}
              </VegaTabGroup>
              {firstTransactionEvent.current ? (
                <TransactionEventCard
                  transactionEvent={firstTransactionEvent.current}
                  transactionId={transaction.transactionId}
                />
              ) : null}
            </VegaFlex>
          </VegaCard>
        </VegaFlex>
        <VegaFlex justifyContent="end" gap="size-12">
          {showReversalButton ? (
            <VegaButton
              label={`${reversalTypeLabel} Transaction`}
              variant="secondary"
              onVegaClick={() => {
                setLoadingIndicator(true);
                push(
                  `/${params.merchant}/transactions/history/${transaction.transactionId}/reverse`
                );
              }}
            />
          ) : null}
          <VegaButtonGroup
            id="transactionActions"
            onVegaClick={(e) => handleActionsButtonClicked(e.detail)}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="email"
              label="Email Receipt"
              icon="fa-regular fa-envelope"
            />
            <VegaButtonGroupItem
              itemKey="otherActions"
              icon="fa-solid fa-chevron-down"
              dropdownProps={{
                trigger: "click",
              }}
              dropdownSource={[
                {
                  key: "print",
                  label: "Print PDF",
                  prefixIcon: "fa-regular fa-print",
                },
                {
                  key: "download",
                  label: "Download",
                  prefixIcon: "fa-solid fa-up-right-from-square",
                },
                // {
                //   key: "resend",
                //   label: "Resend Data Post",
                //   prefixIcon: "fa-solid fa-arrow-right-to-bracket",
                // },
              ]}
            />
          </VegaButtonGroup>
        </VegaFlex>
      </VegaFlex>
      {receiptModalOpen ? (
        <ReceiptContext.Provider
          value={{ receipt: receipt, setReceipt: () => {} }}
        >
          <EmailReceiptModal
            open={receiptModalOpen}
            onCancel={() => {
              setReceiptModalOpen(false);
              return true;
            }}
            type="Transaction"
            transactionId={Number(params.id)}
            successFooter={
              <VegaFlex gap="size-12" justifyContent="end">
                <VegaButton
                  variant="secondary"
                  icon="fa-solid fa-share"
                  label="Exit to Transactions"
                  onVegaClick={() => {
                    push(`/${params.merchant}/transactions`);
                  }}
                />
                <VegaButton
                  label="Close"
                  onVegaClick={() => {
                    setReceiptModalOpen(false);
                  }}
                  variant="primary"
                />
              </VegaFlex>
            }
            reversal={isAReversal(transaction.transactionType)}
            successSubHeader='Click "Close" to return to the Transaction record, or click "Exit to Transactions" to navigate to the Transactions dashboard.'
          />
        </ReceiptContext.Provider>
      ) : null}
    </>
  );
}
