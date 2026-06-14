import {
  advancedSearchFutureDatedTransactions,
  searchFutureDatedTransactions,
} from "@/app/api/FutureDatedPaymentActions";
import FutureDatedTransactions from "@/components/Transaction/FutureDated/Search/FutureDatedTransactions";
import { FutureDatedTransactionSearchResponse } from "@/types/FutureDatedTransaction.types";
import { FutureDatedTransactionSearchParamKeys } from "@/types/searchParams/FutureDatedTransactionSearchParamKeys";
import { SearchType } from "@/types/SearchType";

async function getFutureDatedTransactions(
  searchParams: ReadonlyMap<FutureDatedTransactionSearchParamKeys, string>,
  merchant: string
): Promise<FutureDatedTransactionSearchResponse> {
  const searchType = searchParams.get("searchType") ?? SearchType.Standard;

  switch (searchType) {
    case SearchType.Advanced:
      return await advancedSearchFutureDatedTransactions(
        merchant,
        searchParams
      );
    default:
      return await searchFutureDatedTransactions(
        merchant,
        searchParams.get("pageSize") ?? "10",
        searchParams.get("page") ?? "1",
        searchParams.get("searchTerm") ?? ""
      );
  }
}

export default async function FutureDatedTransactionSearchResults({
  searchParams,
  merchant,
}: {
  searchParams: ReadonlyMap<FutureDatedTransactionSearchParamKeys, string>;
  merchant: string;
}) {
  const searchRequest = getFutureDatedTransactions(searchParams, merchant);

  return (
    <FutureDatedTransactions
      searchRequest={searchRequest}
      searchParams={searchParams}
    ></FutureDatedTransactions>
  );
}
