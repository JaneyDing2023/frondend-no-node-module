import {
  advancedSearchScheduledPayments,
  searchScheduledPayments,
} from "@/app/api/ScheduledPaymentActions";
import ScheduledPaymentsSearchResults from "@/components/Transaction/ScheduledPayment/ScheduledPaymentsSearchResults";
import { ScheduledPaymentSearchResponse } from "@/types/ScheduledPayment.types";
import { SearchType } from "@/types/SearchType";
import { ScheduledPaymentSearchParamKeys } from "@/types/searchParams/ScheduledPaymentSearchParamKeys";

async function getScheduledPayments(
  searchParams: ReadonlyMap<ScheduledPaymentSearchParamKeys, string>,
  merchant: string
): Promise<ScheduledPaymentSearchResponse> {
  const searchType = searchParams.get("searchType") ?? SearchType.Standard;

  switch (searchType) {
    case SearchType.Advanced:
      return await advancedSearchScheduledPayments(merchant, searchParams);
    default:
      return await searchScheduledPayments(
        merchant,
        searchParams.get("pageSize") ?? "10",
        searchParams.get("searchTerm") ?? "",
        searchParams.get("nextPageToken") ?? "",
        searchParams.get("previousPageToken") ?? ""
      );
  }
}

export default async function ScheduledPaymentsSearchPage({
  searchParams,
  merchant,
}: {
  searchParams: ReadonlyMap<ScheduledPaymentSearchParamKeys, string>;
  merchant: string;
}) {
  const searchRequest = getScheduledPayments(searchParams, merchant);

  return (
    <ScheduledPaymentsSearchResults
      searchRequest={searchRequest}
      searchParams={searchParams}
    />
  );
}
