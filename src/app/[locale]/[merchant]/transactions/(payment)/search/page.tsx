import { getPaymentBillTypes } from "@/app/api/BillTypeActions";
import { getMerchantBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import BillSearchLoading from "@/components/BillSearchLoading/BillSearchLoading";
import ContentPage from "@/components/Common/ContentPage/ContentPage";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ManageBills from "@/components/ManageBills/ManageBills";
import BillSearchContent from "@/components/Management/Bill/Search/BillSearchContent";
import { valuesToArray } from "@/extensions/MapExtensions";
import { redirect } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import TransactionBillSearchPage from "./searchResults";

export default async function TransactionBillsPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<{
    amountMax?: string;
    amountMin?: string;
    billType?: string;
    dueDateMax?: string;
    dueDateMin?: string;
    id1?: string;
    id2?: string;
    id3?: string;
    id4?: string;
    lastName?: string;
    includePaidBills?: string;
    page?: string;
    pageSize?: string;
    searchTerm?: string;
    searchType?: string;
  }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const configs = await getMerchantBillConfiguration(resolvedParams.merchant);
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

  if (configs.isSuccessful) {
    if (configs.merchantConfigValues.isAcceptingBlindPayments) {
      redirect({
        href: `/${resolvedParams.merchant}/transactions`,
        locale: resolvedParams.locale,
      });
    } else {
      return (
        <ContentPage
          header="Manage Bills"
          subHeader="Find and manage outstanding bills within the system."
        >
          <ManageBills merchantConfigurations={configs.merchantConfigValues}>
            <BillSearchContent
              showNewButton={false}
              billTypesRequest={billTypesRequest}
              searchParams={billSearchParams}
            >
              <Suspense
                fallback={<BillSearchLoading />}
                key={join(
                  "-",
                  concat(
                    values(resolvedParams),
                    valuesToArray(billSearchParams)
                  )
                )}
              >
                <TransactionBillSearchPage
                  configurations={configs.merchantConfigValues}
                  searchParams={billSearchParams}
                  params={resolvedParams}
                />
              </Suspense>
            </BillSearchContent>
          </ManageBills>
        </ContentPage>
      );
    }
  } else {
    return (
      <ErrorCard
        message={
          configs.message ||
          "Error retrieving merchant configurations. We are unable to display the bill search page."
        }
      />
    );
  }
}
