"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import BillDetailButtonCircle from "@/components/ManageBills/BillDetailButtonCircle";
import SearchResultCard from "@/components/SearchResultCard/SearchResultCard";
import SearchResultCardApplicationLabel from "@/components/SearchResultCard/SearchResultCardApplicationLabel";
import SearchResultCardBillCountLabel from "@/components/SearchResultCard/SearchResultCardBillCountLabel";
import SearchResultCardDateLabel from "@/components/SearchResultCard/SearchResultCardDateLabel";
import SearchResultCardIdLabel from "@/components/SearchResultCard/SearchResultCardIdLabel";
import SearchResultCardPersonLabel from "@/components/SearchResultCard/SearchResultCardPersonLabel";
import SearchResultCardTitle from "@/components/SearchResultCard/SearchResultCardTitle";
import TransactionTypeChip from "@/components/TransactionTypeChip/TransactionTypeChip";
import { useApplicationToNames } from "@/hooks/useApplicationToNames";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { SimpleTransaction } from "@/types/Transaction.types";
import { format } from "date-fns";
import { useParams } from "next/navigation";
import { useMemo } from "react";

export default function TransactionHistoryCard({
  transaction,
}: {
  transaction: SimpleTransaction;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const applicationName = useApplicationToNames(transaction.application);

  const mainTitle = useMemo(
    () => (
      <>
        <TransactionTypeChip type={transaction.transactionType} />
        <SearchResultCardTitle>Transaction</SearchResultCardTitle>
        <SearchResultCardIdLabel>
          {transaction.transactionId}
        </SearchResultCardIdLabel>
      </>
    ),
    [transaction.transactionId, transaction.transactionType]
  );

  const amountTitle = useMemo(() => {
    return <CurrencyFormat input={transaction.totalAmount} />;
  }, [transaction.totalAmount]);

  const secondaryTitle = useMemo(
    () => (
      <>
        <SearchResultCardDateLabel>{`Processed on ${format(transaction.transactionDate, "MM-dd-yyyy")}`}</SearchResultCardDateLabel>
        <SearchResultCardPersonLabel>
          {[transaction.payorFirstName, transaction.payorLastName]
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

  const billsCountTitle = useMemo(() => {
    return (
      <SearchResultCardBillCountLabel>{`${transaction.billsCount} Bill${transaction.billsCount === 1 ? "" : "s"}`}</SearchResultCardBillCountLabel>
    );
  }, [transaction.billsCount]);

  const actions = useMemo(
    () => (
      <BillDetailButtonCircle
        onClick={() => {
          setLoadingIndicator(true);
          push(
            `/${params.merchant}/transactions/history/${transaction.transactionId}/details`
          );
        }}
      />
    ),
    [push, setLoadingIndicator, params.merchant, transaction.transactionId]
  );

  return (
    <SearchResultCard
      mainTitleSlot={mainTitle}
      secondaryTitleSlot={secondaryTitle}
      mainSubTitleSlot={amountTitle}
      secondarySubTitleSlot={billsCountTitle}
      actionsSlot={actions}
    />
  );
}
