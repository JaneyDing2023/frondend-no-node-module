"use client";

import SearchHeader from "@/components/SearchHeader/SearchHeader";
import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { CustomerSearchParamKeys } from "@/types/searchParams/CustomerSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import {
  VegaButton,
  VegaButtonLink,
  VegaTooltip,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import AdvancedCustomerSearchModal from "./AdvancedCustomerSearchModal";

export default function CustomerSearchContent({
  searchParams,
  children,
}: {
  searchParams: ReadonlyMap<CustomerSearchParamKeys, string>;
  children: React.ReactNode;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { push, replace } = useRouter();
  const params = useParams<MerchantRoute>();
  const pathname = usePathname();
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();

  return (
    <>
      <SearchHeader
        title="Search Customers"
        subTitle="Search by customer name or email."
        searchInputPlaceholder="Search by customer name or email..."
        searchInputValue={searchParams.get("searchTerm") ?? ""}
        onSubmit={(value: string) => {
          const urlParams = buildUrlParams(
            new Map([
              ["searchType", SearchType.Standard],
              ["searchTerm", value],
              ["page", "1"],
              ["pageSize", searchParams.get("pageSize") || "10"],
            ])
          );

          basePageParamsDispatch(urlParams);

          replace(`${pathname}?${urlParams.toString()}`);
        }}
        newButtonSlot={
          <VegaButton
            icon="far fa-plus"
            label="New Customer"
            onVegaClick={() => {
              push(`/${params.merchant}/customers/add`);
            }}
          />
        }
        advancedSearchButtonSlot={
          <VegaTooltip
            text="Advanced Customer Search"
            disableInteractive={true}
          >
            <VegaButtonLink
              id="advancedCustomerSearchLink"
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
      <AdvancedCustomerSearchModal
        searchParams={searchParams}
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
      />
    </>
  );
}
