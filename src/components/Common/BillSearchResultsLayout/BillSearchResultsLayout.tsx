"use client";

import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import { IBill } from "@/types/Bill.types";
import { BillSearchResponse } from "@/types/BillSearchResponse";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { VegaPaginationCustomEvent } from "@globalpayments/vega";
import { VegaCard, VegaFlex, VegaPagination } from "@globalpayments/vega-react";
import { isEmpty } from "ramda";
import { ReactNode, use } from "react";
import ErrorCard from "../../ErrorCard/ErrorCard";
import EmptySearchResultsCard from "../EmptySearchResultsCard/EmptySearchResultsCard";

export default function BillSearchResultsLayout({
  searchParams,
  searchRequest,
  children,
}: {
  searchParams: ReadonlyMap<BillSearchParamKeys, string>;
  searchRequest: Promise<BillSearchResponse>;
  children: (items: IBill[]) => ReactNode;
}) {
  const searchResponse = use(searchRequest);
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();
  const pathname = usePathname();
  const { replace } = useRouter();

  const onPageNumberChanged = (e: VegaPaginationCustomEvent<number>) => {
    if (e.detail.toString() !== searchParams.get("page")) {
      const urlParams = buildUrlParams(
        new Map([...searchParams, ["page", e.detail.toString()]])
      );
      basePageParamsDispatch(urlParams);

      replace(`${pathname}?${urlParams.toString()}`);
    }
  };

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
    if (isEmpty(searchResponse.items)) {
      return <EmptySearchResultsCard />;
    } else {
      return (
        <>
          <VegaCard backgroundColor="bg-page" padding="size-24">
            <VegaFlex direction="col" gap="size-20">
              {children(searchResponse.items)}
            </VegaFlex>
          </VegaCard>
          <VegaFlex gap="size-16" alignItems="center" justifyContent="center">
            <VegaPagination
              id="billSearchResultsPagination"
              current={Number(searchParams.get("page")) || 1}
              total={searchResponse?.totalCount || 0}
              extensions={[
                ["currentPageLabel", "pageSelector", "pageSizeSelector"],
              ]}
              onVegaChange={onPageNumberChanged}
              onVegaPageSizeChange={onPageSizeChanged}
              pageSize={Number(searchParams.get("pageSize")) || 5}
              pageSizeSelectorOptions={[5, 10, 20, 40, 50]}
            />
          </VegaFlex>
        </>
      );
    }
  } else {
    return (
      <ErrorCard
        message={searchResponse.message || "Error retrieving bills."}
      />
    );
  }
}
