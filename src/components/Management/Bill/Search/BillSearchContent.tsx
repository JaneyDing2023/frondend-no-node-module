"use client";

import AdvancedBillSearchModal from "@/components/AdvancedBillSearchModal/AdvancedBillSearchModal";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import SearchHeader from "@/components/SearchHeader/SearchHeader";
import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import { BillTypesResponse } from "@/types/billTypes/BillTypesResponse";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import {
  VegaButton,
  VegaButtonLink,
  VegaTooltip,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use, useState } from "react";

export default function BillSearchContent({
  showNewButton,
  billTypesRequest,
  searchParams,
  children,
}: {
  showNewButton: boolean;
  billTypesRequest: Promise<BillTypesResponse>;
  searchParams: ReadonlyMap<BillSearchParamKeys, string>;
  children: React.ReactNode;
}) {
  const billTypesResponse = use(billTypesRequest);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { push, replace } = useRouter();
  const params = useParams<MerchantRoute>();
  const pathname = usePathname();
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();

  if (billTypesResponse.isSuccessful) {
    return (
      <>
        <SearchHeader
          title="Search Bills"
          subTitle="Use the search bar to find your bills by typing in keywords, or use the advanced search button to search with multiple filters."
          searchInputPlaceholder="Search by bill type, identifier fields, or payor first or last name..."
          searchInputValue={searchParams.get("searchTerm") ?? ""}
          onSubmit={(value: string) => {
            const urlParams = buildUrlParams(
              new Map([
                ["searchType", SearchType.Standard],
                ["searchTerm", value],
                ["page", "1"],
                ["pageSize", searchParams.get("pageSize") || "5"],
              ])
            );

            basePageParamsDispatch(urlParams);

            replace(`${pathname}?${urlParams.toString()}`);
          }}
          newButtonSlot={
            showNewButton ? (
              <VegaButton
                icon="far fa-plus"
                label="New Bill"
                onVegaClick={() => {
                  push(`/${params.merchant}/management/bills/add`);
                }}
              />
            ) : null
          }
          advancedSearchButtonSlot={
            <VegaTooltip text="Advanced Bill Search" disableInteractive={true}>
              <VegaButtonLink
                id="advancedBillSearchLink"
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
        <AdvancedBillSearchModal
          billTypes={billTypesResponse.billTypes}
          isOpen={isModalOpen}
          searchParams={searchParams}
          setIsOpen={setIsModalOpen}
        />
      </>
    );
  } else {
    return (
      <ErrorCard
        message={
          billTypesResponse.message ||
          "Error retrieving merchant bill types. We are unable to display the bill search page."
        }
      />
    );
  }
}
