import { getBillsAdvancedSearch, getBillsSearch } from "@/app/api/BillActions";
import { getMerchantBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import BillSearchResults from "@/components/Management/Bill/Search/BillSearchResults";
import { BillSearchResponse } from "@/types/BillSearchResponse";
import { SearchType } from "@/types/SearchType";
import { Timezone } from "@/types/enums/Timezone";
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

export default async function BillSearchPage({
  searchParams,
  merchant,
}: {
  searchParams: ReadonlyMap<BillSearchParamKeys, string>;
  merchant: string;
}) {
  const configurations = await getMerchantBillConfiguration(merchant);
  const searchRequest = searchBills(
    searchParams,
    merchant,
    configurations.isSuccessful
      ? configurations.merchantConfigValues.localTimeZone
      : Timezone.UTC
  );

  return (
    <BillSearchResults
      searchRequest={searchRequest}
      searchParams={searchParams}
    />
  );
}
