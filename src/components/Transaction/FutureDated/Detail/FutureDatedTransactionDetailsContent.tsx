"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { simpleHash } from "@/extensions/StringExtensions";
import useNumberToFixed from "@/hooks/useNumberToFixed";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { FutureDatedTransactionResponse } from "@/types/FutureDatedTransaction.types";
import { IBillTransaction } from "@/types/Transaction.types";
import {
  VegaCard,
  VegaFlex,
  VegaTabGroup,
  VegaTabGroupPanel,
} from "@globalpayments/vega-react";
import { use, useEffect } from "react";
import BillDetailCard from "../../Common/BillDetailCard/BillDetailCard";
import PayorCard from "../../Details/PayorCard";
import FutureDatedTransactionAmountCard from "./FutureDatedTransactionAmountCard";
import FutureDatedTransactionHeader from "./FutureDatedTransactionHeader";
import PaymentMethodCard from "./PaymentMethodCard";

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

export default function FutureDatedTransactionDetailsContent({
  transactionRequest,
}: {
  transactionRequest: Promise<FutureDatedTransactionResponse>;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const transaction = use(transactionRequest);
  const { safeAdd } = useNumberToFixed();

  useEffect(() => setLoadingIndicator(false), [setLoadingIndicator]);

  if (transaction.isSuccessful) {
    return (
      <>
        <VegaFlex direction="col" gap="size-20">
          <VegaFlex gap="size-20" direction="col">
            <VegaCard
              padding="size-24"
              variant="border"
              backgroundColor="bg-secondary"
            >
              <VegaFlex direction="col" gap="size-16">
                <FutureDatedTransactionHeader
                  application={transaction.transaction.application}
                  createdByUserName={transaction.transaction.createdBy}
                  transactionDate={
                    transaction.transaction.transactionDateUtc ??
                    new Date().toISOString()
                  }
                  transactionId={
                    transaction.transaction.futureDatedTransactionId ?? 0
                  }
                  isCancelled={transaction.transaction.isCancelled}
                  isSuccessful={transaction.transaction.isSuccessful}
                  attempts={transaction.transaction.attempts}
                />
                <FutureDatedTransactionAmountCard
                  amount={transaction.transaction.amount ?? 0}
                  feeAmount={transaction.transaction.feeAmount ?? 0}
                  totalAmount={
                    safeAdd(
                      transaction.transaction.amount,
                      transaction.transaction.feeAmount ?? 0
                    ) ?? 0
                  }
                />
                <VegaTabGroup
                  tabItems={transaction.transaction.bills.map((b, i) => ({
                    label: b.billTypeName,
                    dataTarget: `bill-${generateBillHash(b, i)}`,
                  }))}
                  variant="secondary"
                >
                  {transaction.transaction.bills.map((b, i) => {
                    const billHash = generateBillHash(b, i);

                    return (
                      <VegaTabGroupPanel key={billHash} id={`bill-${billHash}`}>
                        <BillDetailCard billTransaction={b} />
                      </VegaTabGroupPanel>
                    );
                  })}
                </VegaTabGroup>
                <PayorCard payor={transaction.transaction.payor} />
                <PaymentMethodCard
                  paymentMethod={
                    PaymentMethod[transaction.transaction.account.paymentMethod]
                  }
                  maskedAccountNumber={
                    transaction.transaction.account.accountLastFour
                  }
                  expirationMonth={
                    transaction.transaction.account.expirationMonth ?? ""
                  }
                  expirationYear={
                    transaction.transaction.account.expirationYear ?? ""
                  }
                />
              </VegaFlex>
            </VegaCard>
          </VegaFlex>
        </VegaFlex>
      </>
    );
  } else {
    return <ErrorCard message={transaction.message} />;
  }
}
