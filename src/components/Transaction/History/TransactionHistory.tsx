"use client";

import EmptySearchResultsCard from "@/components/Common/EmptySearchResultsCard/EmptySearchResultsCard";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import SearchHeader from "@/components/SearchHeader/SearchHeader";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import useMap from "@/hooks/useMap";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { usePathname, useRouter } from "@/i18n/navigation";
import { SearchType } from "@/types/SearchType";
import {
  SimpleTransaction,
  TransactionSearchResponse,
} from "@/types/Transaction.types";
import { TransactionSearchParamKeys } from "@/types/searchParams/TransactionSearchParamKeys";
import { VegaPaginationCustomEvent } from "@globalpayments/vega";
import {
  VegaButtonCircle,
  VegaButtonLink,
  VegaCard,
  VegaFlex,
  VegaPagination,
  VegaTooltip,
} from "@globalpayments/vega-react";
import { and, equals, isEmpty, isNil, not } from "ramda";
import { use, useEffect, useState } from "react";
import AdvancedTransactionSearchModal from "./AdvancedTransactionSearchModal";
import TransactionHistoryCard from "./TransactionHistoryCard";

export default function TransactionHistory({
  searchRequest,
  searchParams,
}: {
  searchRequest: Promise<TransactionSearchResponse>;
  searchParams: ReadonlyMap<TransactionSearchParamKeys, string>;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const searchResponse = use(searchRequest);
  const [
    currentSearchParams,
    mutateSearchParams,
    mergeSearchParams,
    replaceSearchParams,
  ] = useMap<TransactionSearchParamKeys, string>(searchParams);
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
      setLoadingIndicator(true);
      replace(`${pathname}?${params.toString()}`);
    }
  }, [
    basePageParamsDispatch,
    currentSearchParams,
    pathname,
    replace,
    searchParams,
  ]);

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
            title="Search Transactions"
            subTitle="Search transactions by selecting search fields below, or make an advanced search."
            searchInputPlaceholder="Search Transactions"
            searchInputValue={currentSearchParams.get("searchTerm") ?? ""}
            onSubmit={(value: string) =>
              replaceSearchParams(
                new Map<TransactionSearchParamKeys, string>([
                  ["searchType", SearchType.Standard],
                  ["searchTerm", value],
                  ["nextPageToken", ""],
                  ["previousPageToken", ""],
                  ["pageSize", currentSearchParams.get("pageSize") ?? "10"],
                ])
              )
            }
            advancedSearchButtonSlot={
              <VegaTooltip
                text="Advanced Transaction Search"
                disableInteractive={true}
              >
                <VegaButtonLink
                  id="advancedTransactionSearchLink"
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
                    searchResponse.transactions.map((t: SimpleTransaction) => (
                      <TransactionHistoryCard
                        transaction={t}
                        key={t.transactionId}
                      />
                    ))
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
                  onVegaClick={() =>
                    mergeSearchParams(
                      new Map<TransactionSearchParamKeys, string>([
                        ["nextPageToken", ""],
                        [
                          "previousPageToken",
                          searchResponse.previousPageToken?.toString() ?? "",
                        ],
                      ])
                    )
                  }
                />
                <VegaPagination
                  extensions={[["pageSizeSelector"]]}
                  pageSize={Number(currentSearchParams.get("pageSize")) || 10}
                  onVegaPageSizeChange={onPageSizeChanged}
                />
                <VegaButtonCircle
                  id="next"
                  variant="icon-only"
                  size="small"
                  icon="fa-solid fa-chevron-right"
                  iconColor="text-link"
                  disabled={isNil(searchResponse.nextPageToken)}
                  onVegaClick={() =>
                    mergeSearchParams(
                      new Map<TransactionSearchParamKeys, string>([
                        [
                          "nextPageToken",
                          searchResponse.nextPageToken?.toString() ?? "",
                        ],
                        ["previousPageToken", ""],
                      ])
                    )
                  }
                />
              </VegaFlex>
            </>
          ) : (
            <ErrorCard
              message={
                searchResponse.message || "Error retrieving transactions."
              }
            />
          )}
        </VegaFlex>
      </VegaCard>
      {isModalOpen ? (
        <AdvancedTransactionSearchModal
          isOpen={isModalOpen}
          defaultSearchParams={currentSearchParams}
          setSearchParams={replaceSearchParams}
          setIsOpen={setIsModalOpen}
        />
      ) : null}
    </>
  );
}
