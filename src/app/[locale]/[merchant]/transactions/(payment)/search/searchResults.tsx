import { getBillsAdvancedSearch, getBillsSearch } from "@/app/api/BillActions";
import TransactionBillSearchResults from "@/components/Transaction/TransactionBillSearchResults";
import { BillSearchResponse } from "@/types/BillSearchResponse";
import { SearchType } from "@/types/SearchType";
import { IMerchantBillConfiguration } from "@/types/configurations/IMerchantBillConfiguration";
import { Timezone } from "@/types/enums/Timezone";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";

async function searchBills(
  searchParams: ReadonlyMap<BillSearchParamKeys, string>,
  merchant: string,
  localTimeZone: Timezone
): Promise<BillSearchResponse> {
  const searchType = searchParams.get("searchType") ?? SearchType.Standard;

  switch (searchType) {
    case SearchType.Advanced:
      return await getBillsAdvancedSearch(
        searchParams,
        merchant,
        localTimeZone
      );
    default:
      return await getBillsSearch(
        searchParams.get("searchTerm") ?? "",
        searchParams.get("pageSize") ?? "5",
        searchParams.get("page") ?? "1",
        merchant,
        localTimeZone
      );
  }
}

export default async function TransactionBillSearchPage({
  configurations,
  searchParams,
  params,
}: {
  configurations: IMerchantBillConfiguration;
  searchParams: ReadonlyMap<BillSearchParamKeys, string>;
  params: MerchantRoute;
}) {
  const billsRequest = searchBills(
    searchParams,
    params.merchant,
    configurations.localTimeZone
  );

  return (
    <TransactionBillSearchResults
      searchParams={searchParams}
      searchRequest={billsRequest}
      configurations={configurations}
    />
  );
}
