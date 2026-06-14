import { getPaymentBillTypes } from "@/app/api/BillTypeActions";
import BillSearchLoading from "@/components/BillSearchLoading/BillSearchLoading";
import ContentPage from "@/components/Common/ContentPage/ContentPage";
import BillSearchContent from "@/components/Management/Bill/Search/BillSearchContent";
import { valuesToArray } from "@/extensions/MapExtensions";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import BillSearchPage from "./searchResults";

export default async function BillsPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<Record<BillSearchParamKeys, string>>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const billTypesRequest = getPaymentBillTypes(resolvedParams.merchant);
  const billSearchParams = new Map<BillSearchParamKeys, string>([
    ["amountMax", resolvedSearchParams.amountMax || ""],
    ["amountMin", resolvedSearchParams.amountMin || ""],
    ["billType", resolvedSearchParams.billType || ""],
    ["dueDateMax", resolvedSearchParams.dueDateMax || ""],
    ["dueDateMin", resolvedSearchParams.dueDateMin || ""],
    ["id1", resolvedSearchParams.id1 || ""],
    ["id2", resolvedSearchParams.id2 || ""],
    ["id3", resolvedSearchParams.id3 || ""],
    ["id4", resolvedSearchParams.id4 || ""],
    ["lastName", resolvedSearchParams.lastName || ""],
    ["includePaidBills", resolvedSearchParams.includePaidBills || ""],
    ["page", resolvedSearchParams.page || "1"],
    ["pageSize", resolvedSearchParams.pageSize || "5"],
    ["searchTerm", resolvedSearchParams.searchTerm || ""],
    [
      "searchType",
      (resolvedSearchParams.searchType as SearchType) || SearchType.Standard,
    ],
  ]);

  return (
    <ContentPage
      header="Manage Bills"
      subHeader="Find and manage outstanding bills within the system."
    >
      <BillSearchContent
        showNewButton={true}
        billTypesRequest={billTypesRequest}
        searchParams={billSearchParams}
      >
        <Suspense
          fallback={<BillSearchLoading />}
          key={join(
            "-",
            concat(values(resolvedParams), valuesToArray(billSearchParams))
          )}
        >
          <BillSearchPage
            searchParams={billSearchParams}
            merchant={resolvedParams.merchant}
          />
        </Suspense>
      </BillSearchContent>
    </ContentPage>
  );
}
