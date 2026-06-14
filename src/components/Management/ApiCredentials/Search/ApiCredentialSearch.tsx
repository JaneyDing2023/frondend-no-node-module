"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import useMap from "@/hooks/useMap";
import { usePathname, useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { UserSearchResponse } from "@/types/User.types";
import { VegaPaginationCustomEvent } from "@globalpayments/vega";
import {
  VegaButton,
  VegaButtonCircle,
  VegaCard,
  VegaFlex,
  VegaPagination,
  VegaTable,
  VegaTableBody,
  VegaTableCell,
  VegaTableHead,
  VegaTableHeadCell,
  VegaTableHeadRow,
  VegaTableRow,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { and, equals, isEmpty, isNil, not } from "ramda";
import { useEffect } from "react";
import UserSearchHeader from "../../UserSearchHeader/UserSearchHeader";

export default function ApiCredentialSearch({
  searchResponse,
  searchParams,
}: {
  searchResponse: UserSearchResponse;
  searchParams: ReadonlyMap<UserSearchParamKeys, string>;
}) {
  const [currentSearchParams, mutateSearchParams, , replaceSearchParams] =
    useMap<UserSearchParamKeys, string>(searchParams);
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();
  const pathname = usePathname();
  const { replace, push } = useRouter();
  const params = useParams<MerchantRoute>();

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
    searchParams,
    pathname,
    replace,
    currentSearchParams,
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
    <VegaCard padding="size-32">
      <VegaFlex gap="size-24" direction="col">
        <UserSearchHeader
          title="Search Credentials"
          subTitle="Search by username or email address."
          searchInputPlaceholder="Search Credentials"
          searchInputValue={currentSearchParams.get("searchTerm") ?? ""}
          showInactive={currentSearchParams.get("includeInactive") ?? "false"}
          userType="apicredentials"
          onShowInactive={(value: string) =>
            mutateSearchParams("includeInactive", value)
          }
          onSubmit={(value: string) =>
            replaceSearchParams(
              new Map<UserSearchParamKeys, string>([
                [
                  "includeInactive",
                  currentSearchParams.get("includeInactive") ?? "false",
                ],
                ["searchType", SearchType.Standard],
                ["searchTerm", value],
                ["page", "1"],
                ["pageSize", currentSearchParams.get("pageSize") || "10"],
              ])
            )
          }
          newButtonSlot={
            <VegaButton
              icon="fa-regular fa-plus"
              label="New API Credential"
              onVegaClick={() => {
                push(`/${params.merchant}/management/credentials/add`);
              }}
            />
          }
          advancedSearchButtonSlot={null}
        />
        {searchResponse.isSuccessful ? (
          <VegaCard variant="border" style={{ overflow: "hidden" }}>
            <VegaTable
              id="credentialSearchResultsTable"
              emptyDescription="No API Credentials found"
            >
              <VegaTableHead>
                <VegaTableHeadRow>
                  <VegaTableHeadCell>Username</VegaTableHeadCell>
                  <VegaTableHeadCell>Email Address</VegaTableHeadCell>
                  <VegaTableHeadCell textAlign="center">
                    Actions
                  </VegaTableHeadCell>
                </VegaTableHeadRow>
              </VegaTableHead>
              <VegaTableBody>
                {searchResponse.isSuccessful
                  ? searchResponse.users.map((u) => (
                      <VegaTableRow rowKey={u.userId.toString()} key={u.userId}>
                        <VegaTableCell>{u.userName}</VegaTableCell>
                        <VegaTableCell>{u.email}</VegaTableCell>
                        <VegaTableCell width="0">
                          <VegaFlex justifyContent="center" gap="size-4">
                            <VegaButtonCircle
                              id="user-info-link"
                              icon="fa-regular fa-circle-info"
                              iconColor="text-link"
                              label={`Details for ${u.userName}`}
                              onVegaClick={() =>
                                push(
                                  `/${params.merchant}/management/credentials/${u.userId}/details`
                                )
                              }
                              tooltip={{ disableInteractive: true }}
                              variant="icon-only"
                              size="small"
                            />
                          </VegaFlex>
                        </VegaTableCell>
                      </VegaTableRow>
                    ))
                  : null}
              </VegaTableBody>
            </VegaTable>
          </VegaCard>
        ) : (
          <ErrorCard
            message={
              searchResponse.message || "Error retrieving API credentials."
            }
          />
        )}
        {searchResponse.isSuccessful ? (
          <VegaFlex gap="size-16" alignItems="center" justifyContent="center">
            <VegaPagination
              id="userSearchResultsPagination"
              current={Number(currentSearchParams.get("page")) || 1}
              total={searchResponse.totalCount || 0}
              extensions={[
                ["currentPageLabel", "pageSelector", "pageSizeSelector"],
              ]}
              onVegaChange={onPageNumberChanged}
              onVegaPageSizeChange={onPageSizeChanged}
              pageSize={Number(currentSearchParams.get("pageSize")) || 10}
            />
          </VegaFlex>
        ) : null}
      </VegaFlex>
    </VegaCard>
  );
}
