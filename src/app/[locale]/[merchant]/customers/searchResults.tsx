import {
  getCustomers,
  getCustomersAdvancedSearch,
} from "@/app/api/CustomerActions";
import CustomerSearchResults from "@/components/Customer/Search/CustomerSearchResults";
import { CustomerSearchResponse } from "@/types/CustomerResponse";
import { CustomerSearchParamKeys } from "@/types/searchParams/CustomerSearchParamKeys";
import { SearchType } from "@/types/SearchType";

async function searchCustomers(
  searchParams: ReadonlyMap<CustomerSearchParamKeys, string>,
  merchant: string
): Promise<CustomerSearchResponse> {
  const searchType = searchParams.get("searchType") ?? SearchType.Standard;

  switch (searchType) {
    case SearchType.Advanced:
      return getCustomersAdvancedSearch(
        searchParams.get("firstName") ?? "",
        searchParams.get("lastName") ?? "",
        searchParams.get("emailAddress") ?? "",
        searchParams.get("pageSize") ?? "10",
        searchParams.get("page") ?? "1",
        merchant
      );
    default:
      return getCustomers(
        searchParams.get("searchTerm") ?? "",
        searchParams.get("pageSize") ?? "10",
        searchParams.get("page") ?? "1",
        merchant
      );
  }
}

export default async function CustomerSearchPage({
  searchParams,
  merchant,
}: {
  searchParams: ReadonlyMap<CustomerSearchParamKeys, string>;
  merchant: string;
}) {
  const request = searchCustomers(searchParams, merchant);

  return (
    <CustomerSearchResults searchParams={searchParams} request={request} />
  );
}
