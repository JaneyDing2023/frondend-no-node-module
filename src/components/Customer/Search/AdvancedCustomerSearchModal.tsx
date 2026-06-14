"use client";

import PageHeader from "@/components/Common/PageHeader";
import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import { CustomerSearchParamKeys } from "@/types/searchParams/CustomerSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaButtonLink,
  VegaCard,
  VegaFlex,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaModal,
} from "@globalpayments/vega-react";
import { useRef } from "react";
import { AdvancedSearchCriteria } from "./CustomerSearch.types";

export default function AdvancedCustomerSearchModal({
  searchParams,
  isOpen,
  setIsOpen,
}: {
  searchParams: ReadonlyMap<CustomerSearchParamKeys, string>;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) {
  const { replace } = useRouter();
  const pathname = usePathname();
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();

  const advSearchForm = useRef<HTMLVegaFormElement>(null);

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();

    const advancedSearchCriteria = e.detail as AdvancedSearchCriteria;
    const urlParams = buildUrlParams(
      new Map([
        ["searchType", SearchType.Advanced],
        ["firstName", advancedSearchCriteria.firstName],
        ["lastName", advancedSearchCriteria.lastName],
        ["emailAddress", advancedSearchCriteria.emailAddress],
        ["page", "1"],
        ["pageSize", searchParams.get("pageSize") || "10"],
      ])
    );

    basePageParamsDispatch(urlParams);

    replace(`${pathname}?${urlParams.toString()}`);

    setIsOpen(false);
  };

  return (
    <VegaModal
      animation={true}
      backdrop="static"
      open={isOpen}
      onVegaClose={() => {
        setIsOpen(false);
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Advanced Search - Customer"
          textSecondary="Enter fields to find existing customers."
        />
      </div>
      <VegaForm
        ref={advSearchForm}
        data-vega-form="advSearchForm"
        onVegaFormSubmit={handleSubmit}
      >
        <VegaFlex direction="col" gap="size-12">
          <VegaBox>
            <VegaButtonLink
              label="Clear all fields"
              icon="fa-regular fa-x"
              onVegaClick={() => {
                advSearchForm.current?.reset();
              }}
            />
          </VegaBox>
          <VegaCard padding="size-16" variant="border">
            <VegaGrid column={2} row={2} gap="size-16">
              <VegaInput
                id="firstName"
                data-vega-form="firstName"
                label="First Name"
                placeholder="First Name"
                value={searchParams.get("firstName") ?? ""}
                maxLength={50}
              />
              <VegaInput
                id="lastName"
                data-vega-form="lastName"
                label="Last Name"
                placeholder="Last Name"
                value={searchParams.get("lastName") ?? ""}
                maxLength={50}
              />
              <VegaBox gridColumn="1 / span 2">
                <VegaInput
                  id="emailAddress"
                  data-vega-form="emailAddress"
                  label="Email Address"
                  placeholder="Email Address"
                  value={searchParams.get("emailAddress") ?? ""}
                  maxLength={100}
                />
              </VegaBox>
            </VegaGrid>
          </VegaCard>
          <VegaFlex gap="size-12" justifyContent="end">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={() => {
                setIsOpen(false);
              }}
            />
            <VegaButton
              icon="fas fa-magnifying-glass"
              label="Search"
              type="submit"
              variant="primary"
            />
          </VegaFlex>
        </VegaFlex>
      </VegaForm>
    </VegaModal>
  );
}
