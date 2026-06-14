import ContentPage from "@/components/Common/ContentPage/ContentPage";
import CustomerSearchContent from "@/components/Customer/Search/CustomerSearchContent";
import CustomerSearchLoading from "@/components/Customer/Search/CustomerSearchLoading";
import { valuesToArray } from "@/extensions/MapExtensions";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { CustomerSearchParamKeys } from "@/types/searchParams/CustomerSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import CustomerSearchPage from "./searchResults";

export default async function CustomersPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<{
    emailAddress?: string;
    firstName?: string;
    lastName?: string;
    page?: string;
    pageSize?: string;
    searchTerm?: string;
    searchType?: string;
  }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const customerSearchParams = new Map<CustomerSearchParamKeys, string>([
    ["emailAddress", resolvedSearchParams.emailAddress || ""],
    ["firstName", resolvedSearchParams.firstName || ""],
    ["lastName", resolvedSearchParams.lastName || ""],
    ["page", resolvedSearchParams.page || "1"],
    ["pageSize", resolvedSearchParams.pageSize || "10"],
    ["searchTerm", resolvedSearchParams.searchTerm || ""],
    [
      "searchType",
      (resolvedSearchParams.searchType as SearchType) || SearchType.Standard,
    ],
  ]);

  return (
    <ContentPage
      header="Search and Manage Customers"
      subHeader="Find existing customers within the system."
    >
      <CustomerSearchContent searchParams={customerSearchParams}>
        <Suspense
          fallback={<CustomerSearchLoading />}
          key={join(
            "-",
            concat(values(resolvedParams), valuesToArray(customerSearchParams))
          )}
        >
          <CustomerSearchPage
            searchParams={customerSearchParams}
            merchant={resolvedParams.merchant}
          />
        </Suspense>
      </CustomerSearchContent>
    </ContentPage>
  );
}
