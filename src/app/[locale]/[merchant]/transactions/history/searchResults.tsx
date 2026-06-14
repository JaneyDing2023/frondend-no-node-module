import {
  advancedSearchTransactions,
  searchTransactions,
} from "@/app/api/TransactionActions";
import TransactionHistory from "@/components/Transaction/History/TransactionHistory";
import { SearchType } from "@/types/SearchType";
import { TransactionSearchResponse } from "@/types/Transaction.types";
import { TransactionSearchParamKeys } from "@/types/searchParams/TransactionSearchParamKeys";

async function getTransactions(
  searchParams: ReadonlyMap<TransactionSearchParamKeys, string>,
  merchant: string
): Promise<TransactionSearchResponse> {
  const searchType = searchParams.get("searchType") ?? SearchType.Standard;

  switch (searchType) {
    case SearchType.Advanced:
      return await advancedSearchTransactions(merchant, searchParams);
    default:
      return await searchTransactions(
        merchant,
        searchParams.get("pageSize") ?? "10",
        searchParams.get("searchTerm") ?? "",
        searchParams.get("nextPageToken") ?? "",
        searchParams.get("previousPageToken") ?? ""
      );
  }
}

export default async function TransactionSearchResults({
  searchParams,
  merchant,
}: {
  searchParams: ReadonlyMap<TransactionSearchParamKeys, string>;
  merchant: string;
}) {
  const searchRequest = getTransactions(searchParams, merchant);

  return (
    <TransactionHistory
      searchRequest={searchRequest}
      searchParams={searchParams}
    ></TransactionHistory>
  );
}
