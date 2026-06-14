"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import SearchHeader from "@/components/SearchHeader/SearchHeader";
import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import { BillTypesResponse } from "@/types/billTypes/BillTypesResponse";
import { ScheduledPaymentSearchParamKeys } from "@/types/searchParams/ScheduledPaymentSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { VegaButtonLink, VegaTooltip } from "@globalpayments/vega-react";
import { use, useState } from "react";
import AdvancedScheduledPaymentsSearchModal from "./AdvancedScheduledPaymentsSearchModal";

export default function ScheduledPaymentSearchContent({
  billTypesRequest,
  searchParams,
  children,
  newButtonSlot,
}: {
  billTypesRequest: Promise<BillTypesResponse>;
  searchParams: ReadonlyMap<ScheduledPaymentSearchParamKeys, string>;
  children: React.ReactNode;
  newButtonSlot?: React.ReactNode;
}) {
  const billTypesResponse = use(billTypesRequest);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { replace } = useRouter();
  const pathname = usePathname();
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();

  if (billTypesResponse.isSuccessful) {
    return (
      <>
        <SearchHeader
          title="Search Scheduled Payments"
          subTitle="Search scheduled payments by first name, last name or scheduled payment plan ID, or make an advanced search."
          searchInputPlaceholder="Search scheduled payments"
          searchInputValue={searchParams.get("searchTerm") ?? ""}
          onSubmit={(value: string) => {
            const urlParams = buildUrlParams(
              new Map([
                ["searchType", SearchType.Standard],
                ["searchTerm", value],
                ["nextPageToken", ""],
                ["previousPageToken", ""],
                ["pageSize", searchParams.get("pageSize") ?? "10"],
              ])
            );

            basePageParamsDispatch(urlParams);

            replace(`${pathname}?${urlParams.toString()}`);
          }}
          newButtonSlot={newButtonSlot}
          advancedSearchButtonSlot={
            <VegaTooltip
              text="Advanced Scheduled Payments Search"
              disableInteractive={true}
            >
              <VegaButtonLink
                id="advancedScheduledPaymentsSearchLink"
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
        {children}
        {isModalOpen ? (
          <AdvancedScheduledPaymentsSearchModal
            billTypes={billTypesResponse.billTypes}
            searchParams={searchParams}
            isOpen={isModalOpen}
            setIsOpen={setIsModalOpen}
          />
        ) : null}
      </>
    );
  } else {
    return (
      <ErrorCard
        message={
          billTypesResponse.message ||
          "Error retrieving merchant bill types. We are unable to display the scheduled payments search page."
        }
      />
    );
  }
}
