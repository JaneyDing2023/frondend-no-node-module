import { getPaymentBillTypes } from "@/app/api/BillTypeActions";
import ContentPage from "@/components/Common/ContentPage/ContentPage";
import CreateScheduledPaymentButton from "@/components/Transaction/ScheduledPayment/CreateScheduledPaymentButton";
import ScheduledPaymentCreateOnlyContent from "@/components/Transaction/ScheduledPayment/ScheduledPaymentCreateOnlyContent";
import SchedulePaymentLoading from "@/components/Transaction/ScheduledPayment/ScheduledPaymentLoading";
import ScheduledPaymentSearchContent from "@/components/Transaction/ScheduledPayment/ScheduledPaymentSearchContent";
import { valuesToArray } from "@/extensions/MapExtensions";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { ClaimType } from "@/types/enums/ClaimType";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { ScheduledPaymentSearchParamKeys } from "@/types/searchParams/ScheduledPaymentSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import ScheduledPaymentsSearchPage from "./searchResults";

export default async function ScheduledPaymentsPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<{
    status?: string;
    billTypeId?: string;
    id1?: string;
    id2?: string;
    id3?: string;
    id4?: string;
    payorFirstName?: string;
    payorLastName?: string;
    planId?: string;
    nextPageToken?: string;
    previousPageToken?: string;
    pageSize?: string;
    searchTerm?: string;
    searchType?: string;
  }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const hasViewPaymentPlans = profile?.claims.includes(
    ClaimType.ViewPaymentPlans
  );
  const billTypesRequest = hasViewPaymentPlans
    ? getPaymentBillTypes(resolvedParams.merchant)
    : undefined;
  const transactionSearchParams = new Map<
    ScheduledPaymentSearchParamKeys,
    string
  >([
    ["status", resolvedSearchParams.status || ""],
    ["billTypeId", resolvedSearchParams.billTypeId || ""],
    ["id1", resolvedSearchParams.id1 || ""],
    ["id2", resolvedSearchParams.id2 || ""],
    ["id3", resolvedSearchParams.id3 || ""],
    ["id4", resolvedSearchParams.id4 || ""],
    ["payorFirstName", resolvedSearchParams.payorFirstName || ""],
    ["payorLastName", resolvedSearchParams.payorLastName || ""],
    ["planId", resolvedSearchParams.planId || ""],
    ["nextPageToken", resolvedSearchParams.nextPageToken || ""],
    ["previousPageToken", resolvedSearchParams.previousPageToken || ""],
    ["pageSize", resolvedSearchParams.pageSize || "10"],
    ["searchTerm", resolvedSearchParams.searchTerm || ""],
    [
      "searchType",
      (resolvedSearchParams.searchType as SearchType) || SearchType.Standard,
    ],
  ]);

  return (
    <ContentPage
      header="Manage Scheduled Payments"
      subHeader="Find and manage scheduled payments within the system."
    >
      {hasViewPaymentPlans ? (
        <ScheduledPaymentSearchContent
          billTypesRequest={billTypesRequest!}
          searchParams={transactionSearchParams}
          newButtonSlot={
            profile?.claims.includes(
              ClaimType.CreatePaymentPlanInMerchantView
            ) ? (
              <CreateScheduledPaymentButton />
            ) : undefined
          }
        >
          <Suspense
            fallback={<SchedulePaymentLoading />}
            key={join(
              "-",
              concat(
                values(resolvedParams),
                valuesToArray(transactionSearchParams)
              )
            )}
          >
            <ScheduledPaymentsSearchPage
              merchant={resolvedParams.merchant}
              searchParams={transactionSearchParams}
            />
          </Suspense>
        </ScheduledPaymentSearchContent>
      ) : (
        <ScheduledPaymentCreateOnlyContent />
      )}
    </ContentPage>
  );
}
