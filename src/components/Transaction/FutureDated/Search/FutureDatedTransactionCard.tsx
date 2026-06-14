"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import BillDetailButtonCircle from "@/components/ManageBills/BillDetailButtonCircle";
import SearchResultCard from "@/components/SearchResultCard/SearchResultCard";
import SearchResultCardApplicationLabel from "@/components/SearchResultCard/SearchResultCardApplicationLabel";
import SearchResultCardBillCountLabel from "@/components/SearchResultCard/SearchResultCardBillCountLabel";
import SearchResultCardDateLabel from "@/components/SearchResultCard/SearchResultCardDateLabel";
import SearchResultCardIdLabel from "@/components/SearchResultCard/SearchResultCardIdLabel";
import SearchResultCardPersonLabel from "@/components/SearchResultCard/SearchResultCardPersonLabel";
import { useApplicationToNames } from "@/hooks/useApplicationToNames";
import { useRouter } from "@/i18n/navigation";
import { IFutureDatedTransactionSearchDetail } from "@/types/FutureDatedTransaction.types";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaFont } from "@globalpayments/vega-react";
import { format } from "date-fns";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import FutureDatedTransactionChip from "./FutureDatedTransactionChip";

export default function FutureDatedTransactionCard({
  transaction,
}: {
  transaction: IFutureDatedTransactionSearchDetail;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const applicationName = useApplicationToNames(transaction.application);

  const mainTitle = useMemo(
    () => (
      <>
        <FutureDatedTransactionChip
          attempts={transaction.attempts}
          isCancelled={transaction.isCancelled}
          isSuccessful={transaction.isSuccessful}
        />
        <VegaFont variant="font-field-label-em">
          {transaction.transactionType}
        </VegaFont>
        <SearchResultCardIdLabel>
          {transaction.futureDatedTransactionId}
        </SearchResultCardIdLabel>
      </>
    ),
    [
      transaction.attempts,
      transaction.futureDatedTransactionId,
      transaction.isCancelled,
      transaction.isSuccessful,
      transaction.transactionType,
    ]
  );

  const amountTitle = useMemo(() => {
    return <CurrencyFormat input={transaction.amount} />;
  }, [transaction.amount]);

  const secondaryTitle = useMemo(
    () => (
      <>
        <SearchResultCardDateLabel>{`Will process on ${format(
          transaction.transactionDateUtc,
          "MM-dd-yyyy"
        )}`}</SearchResultCardDateLabel>
        <SearchResultCardPersonLabel>
          {[transaction.firstName, transaction.lastName]
            .filter((x) => x)
            .join(" ") || "N/A"}
        </SearchResultCardPersonLabel>
        <SearchResultCardApplicationLabel>
          {applicationName}
        </SearchResultCardApplicationLabel>
      </>
    ),
    [transaction, applicationName]
  );

  const billCountTitle = useMemo(
    () => (
      <SearchResultCardBillCountLabel>{`${transaction.billCount} Bill${transaction.billCount === 1 ? "" : "s"}`}</SearchResultCardBillCountLabel>
    ),
    [transaction.billCount]
  );

  const actions = useMemo(
    () => (
      <BillDetailButtonCircle
        onClick={() =>
          push(
            `/${params.merchant}/transactions/futuredated/${transaction.futureDatedTransactionId}/details`
          )
        }
      />
    ),
    [params.merchant, push, transaction.futureDatedTransactionId]
  );

  return (
    <SearchResultCard
      mainTitleSlot={mainTitle}
      mainSubTitleSlot={amountTitle}
      secondaryTitleSlot={secondaryTitle}
      secondarySubTitleSlot={billCountTitle}
      actionsSlot={actions}
    />
  );
}
