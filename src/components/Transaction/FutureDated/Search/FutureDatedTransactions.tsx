"use client";

import EmptySearchResultsCard from "@/components/Common/EmptySearchResultsCard/EmptySearchResultsCard";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import SearchHeader from "@/components/SearchHeader/SearchHeader";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import useMap from "@/hooks/useMap";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { usePathname, useRouter } from "@/i18n/navigation";
import { FutureDatedTransactionSearchResponse } from "@/types/FutureDatedTransaction.types";
import { FutureDatedTransactionSearchParamKeys } from "@/types/searchParams/FutureDatedTransactionSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { VegaPaginationCustomEvent } from "@globalpayments/vega";
import {
  VegaButtonLink,
  VegaCard,
  VegaFlex,
  VegaPagination,
  VegaTooltip,
} from "@globalpayments/vega-react";
import { and, equals, isEmpty, isNil, not } from "ramda";
import { use, useEffect, useState } from "react";
import AdvancedFutureDatedTransactionSearchModal from "./AdvancedFutureDatedTransactionSearchModal";
import FutureDatedTransactionCard from "./FutureDatedTransactionCard";

export default function FutureDatedTransactions({
  searchRequest,
  searchParams,
}: {
  searchRequest: Promise<FutureDatedTransactionSearchResponse>;
  searchParams: ReadonlyMap<FutureDatedTransactionSearchParamKeys, string>;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const searchResponse = use(searchRequest);
  const [currentSearchParams, mutateSearchParams, , replaceSearchParams] =
    useMap<FutureDatedTransactionSearchParamKeys, string>(searchParams);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { replace } = useRouter();
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();
  const pathname = usePathname();

  useEffect(() => setLoadingIndicator(false), [setLoadingIndicator]);

  useEffect(() => {
    if (not(equals(currentSearchParams, searchParams))) {
      const params = new URLSearchParams();

      for (const [key, value] of currentSearchParams) {
        if (and(not(isEmpty(value)), not(isNil(value)))) {
          params.set(key, value);
        }
      }

      basePageParamsDispatch(params);

      replace(`${pathname}?${params.toString()}`);
    }
  }, [
    basePageParamsDispatch,
    currentSearchParams,
    pathname,
    replace,
    searchParams,
  ]);

  const onPageNumberChanged = (e: VegaPaginationCustomEvent<number>) => {
    if (e.detail.toString() !== currentSearchParams.get("page")) {
      mutateSearchParams("page", e.detail.toString());
    }
  };

  const onPageSizeChanged = (e: VegaPaginationCustomEvent<number>) => {
    if (e.detail.toString() !== currentSearchParams.get("pageSize")) {
      mutateSearchParams("pageSize", e.detail.toString());
    }
  };

  return (
    <>
      <VegaCard padding="size-32">
        <VegaFlex gap="size-24" direction="col">
          <SearchHeader
            title="Search Future Dated Payments"
            subTitle="Search future dated payments by first name, last name or payment ID, or make an advanced search."
            searchInputPlaceholder="Search by payor last name or payment ID"
            searchInputValue={currentSearchParams.get("searchTerm") ?? ""}
            onSubmit={(value: string) =>
              replaceSearchParams(
                new Map<FutureDatedTransactionSearchParamKeys, string>([
                  ["searchType", SearchType.Standard],
                  ["searchTerm", value],
                  ["page", ""],
                  ["pageSize", currentSearchParams.get("pageSize") ?? "10"],
                ])
              )
            }
            advancedSearchButtonSlot={
              <VegaTooltip
                text="Advanced Future Dated Transaction Search"
                disableInteractive={true}
              >
                <VegaButtonLink
                  id="advancedFutureDatedTransactionSearchLink"
                  icon="fa-regular fa-filter-list"
                  size="small"
                  iconType="button"
                  onVegaClick={() => {
                    setIsModalOpen(true);
                  }}
                />
              </VegaTooltip>
            }
          />
          {searchResponse.isSuccessful ? (
            <>
              <VegaCard padding="size-24" backgroundColor="bg-page">
                <VegaFlex direction="col" gap="size-20">
                  {isEmpty(searchResponse.transactions) ? (
                    <EmptySearchResultsCard />
                  ) : (
                    searchResponse.transactions.map((t) => (
                      <FutureDatedTransactionCard
                        transaction={t}
                        key={t.futureDatedTransactionId}
                      />
                    ))
                  )}
                </VegaFlex>
              </VegaCard>
              <VegaFlex gap="size-16" alignItems="center" justifyContent="end">
                <VegaPagination
                  id="customerSearchResultsPagination"
                  current={Number(currentSearchParams.get("page")) || 1}
                  total={
                    searchResponse.isSuccessful ? searchResponse.totalCount : 0
                  }
                  extensions={[
                    ["currentPageLabel", "pageSelector", "pageSizeSelector"],
                  ]}
                  onVegaChange={onPageNumberChanged}
                  onVegaPageSizeChange={onPageSizeChanged}
                  pageSize={Number(currentSearchParams.get("pageSize")) || 10}
                />
              </VegaFlex>
            </>
          ) : (
            <ErrorCard
              message={
                searchResponse.message ||
                "Error retrieving future dated transactions."
              }
            />
          )}
        </VegaFlex>
      </VegaCard>
      {isModalOpen ? (
        <AdvancedFutureDatedTransactionSearchModal
          isOpen={isModalOpen}
          defaultSearchParams={currentSearchParams}
          setSearchParams={replaceSearchParams}
          setIsOpen={setIsModalOpen}
        />
      ) : null}
    </>
  );
}
