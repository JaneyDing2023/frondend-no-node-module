"use client";

import EmptySearchResultsCard from "@/components/Common/EmptySearchResultsCard/EmptySearchResultsCard";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  ScheduledPaymentSearchResponse,
  SimpleScheduledPayment,
} from "@/types/ScheduledPayment.types";
import { ScheduledPaymentSearchParamKeys } from "@/types/searchParams/ScheduledPaymentSearchParamKeys";
import { VegaPaginationCustomEvent } from "@globalpayments/vega";
import {
  VegaButtonCircle,
  VegaCard,
  VegaFlex,
  VegaPagination,
} from "@globalpayments/vega-react";
import { isEmpty, isNil } from "ramda";
import { use } from "react";
import ScheduledPaymentCard from "./ScheduledPaymentCard";

export default function ScheduledPaymentsSearchResults({
  searchRequest,
  searchParams,
}: {
  searchRequest: Promise<ScheduledPaymentSearchResponse>;
  searchParams: ReadonlyMap<ScheduledPaymentSearchParamKeys, string>;
}) {
  const searchResponse = use(searchRequest);
  const { replace } = useRouter();
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();
  const pathname = usePathname();

  const onPageSizeChanged = (e: VegaPaginationCustomEvent<number>) => {
    if (e.detail.toString() !== searchParams.get("pageSize")) {
      const urlParams = buildUrlParams(
        new Map([...searchParams, ["pageSize", e.detail.toString()]])
      );
      basePageParamsDispatch(urlParams);

      replace(`${pathname}?${urlParams.toString()}`);
    }
  };

  if (searchResponse.isSuccessful) {
    if (isEmpty(searchResponse.scheduledPayments)) {
      return <EmptySearchResultsCard />;
    } else {
      return (
        <>
          <VegaCard padding="size-24" backgroundColor="bg-page">
            <VegaFlex direction="col" gap="size-20">
              {searchResponse.scheduledPayments.map(
                (t: SimpleScheduledPayment) => (
                  <ScheduledPaymentCard scheduledPayment={t} key={t.id} />
                )
              )}
            </VegaFlex>
          </VegaCard>
          <VegaFlex gap="size-16" alignItems="center" justifyContent="end">
            <VegaButtonCircle
              id="previous"
              variant="icon-only"
              size="small"
              icon="fa-solid fa-chevron-left"
              iconColor="text-link"
              disabled={isNil(searchResponse.previousPageToken)}
              onVegaClick={() => {
                const urlParams = buildUrlParams(
                  new Map<ScheduledPaymentSearchParamKeys, string>([
                    ...searchParams,
                    ["nextPageToken", ""],
                    [
                      "previousPageToken",
                      searchResponse.previousPageToken?.toString() ?? "",
                    ],
                  ])
                );
                basePageParamsDispatch(urlParams);
                replace(`${pathname}?${urlParams.toString()}`);
              }}
            />
            <VegaPagination
              extensions={[["pageSizeSelector"]]}
              pageSize={Number(searchParams.get("pageSize")) || 10}
              onVegaPageSizeChange={onPageSizeChanged}
            />
            <VegaButtonCircle
              id="next"
              variant="icon-only"
              size="small"
              icon="fa-solid fa-chevron-right"
              iconColor="text-link"
              disabled={isNil(searchResponse.nextPageToken)}
              onVegaClick={() => {
                const urlParams = buildUrlParams(
                  new Map<ScheduledPaymentSearchParamKeys, string>([
                    ...searchParams,
                    [
                      "nextPageToken",
                      searchResponse.nextPageToken?.toString() ?? "",
                    ],
                    ["previousPageToken", ""],
                  ])
                );
                basePageParamsDispatch(urlParams);
                replace(`${pathname}?${urlParams.toString()}`);
              }}
            />
          </VegaFlex>
        </>
      );
    }
  } else {
    return (
      <ErrorCard
        message={
          searchResponse.message || "Error retrieving scheduled payments."
        }
      />
    );
  }
}
