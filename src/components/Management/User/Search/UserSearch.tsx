"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import useMap from "@/hooks/useMap";
import { usePathname, useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { UserSearchResponse } from "@/types/User.types";
import { VegaPaginationCustomEvent } from "@globalpayments/vega";
import {
  VegaButton,
  VegaButtonCircle,
  VegaButtonLink,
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
  VegaTooltip,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { and, equals, isEmpty, isNil, not } from "ramda";
import { useEffect, useState } from "react";
import UserSearchHeader from "../../UserSearchHeader/UserSearchHeader";
import AdvancedUserSearchModal from "./AdvancedUserSearchModal";

export default function UserSearch({
  searchResponse,
  searchParams,
}: {
  searchResponse: UserSearchResponse;
  searchParams: ReadonlyMap<UserSearchParamKeys, string>;
}) {
  const [currentSearchParams, mutateSearchParams, , replaceSearchParams] =
    useMap<UserSearchParamKeys, string>(searchParams);
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const pathname = usePathname();
  const { replace, push } = useRouter();
  const params = useParams<UserRoute>();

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
          <UserSearchHeader
            title="Search Users"
            subTitle="Search by username, email address, first or last name."
            searchInputPlaceholder="Search users"
            searchInputValue={currentSearchParams.get("searchTerm") ?? ""}
            showInactive={currentSearchParams.get("includeInactive") ?? "false"}
            userType="users"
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
                label="New User"
                onVegaClick={() => {
                  push(`/${params.merchant}/management/users/add`);
                }}
              />
            }
            advancedSearchButtonSlot={
              <VegaTooltip
                text="Advanced User Search"
                disableInteractive={true}
              >
                <VegaButtonLink
                  id="advancedUserSearchLink"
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
            <VegaCard variant="border" style={{ overflow: "hidden" }}>
              <VegaTable
                id="userSearchResultsTable"
                emptyDescription="No user records found"
              >
                <VegaTableHead>
                  <VegaTableHeadRow>
                    <VegaTableHeadCell>Name</VegaTableHeadCell>
                    <VegaTableHeadCell>Username</VegaTableHeadCell>
                    <VegaTableHeadCell>Role</VegaTableHeadCell>
                    <VegaTableHeadCell>Email Address</VegaTableHeadCell>
                    <VegaTableHeadCell textAlign="center">
                      Actions
                    </VegaTableHeadCell>
                  </VegaTableHeadRow>
                </VegaTableHead>
                <VegaTableBody>
                  {searchResponse.isSuccessful
                    ? searchResponse.users.map((u) => (
                        <VegaTableRow
                          rowKey={u.userId.toString()}
                          key={u.userId}
                        >
                          <VegaTableCell>
                            {u.lastName}, {u.firstName}
                          </VegaTableCell>
                          <VegaTableCell>{u.userName}</VegaTableCell>
                          <VegaTableCell>{u.role}</VegaTableCell>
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
                                    `/${params.merchant}/management/users/${u.userId}/details`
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
              message={searchResponse.message || "Error retrieving users."}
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
      {isModalOpen ? (
        <AdvancedUserSearchModal
          isOpen={isModalOpen}
          defaultSearchParams={currentSearchParams}
          setSearchParams={replaceSearchParams}
          setIsOpen={setIsModalOpen}
        />
      ) : null}
    </>
  );
}
