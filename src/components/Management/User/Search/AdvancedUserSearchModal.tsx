"use client";

import PageHeader from "@/components/Common/PageHeader";
import useMap from "@/hooks/useMap";
import useRoleOptions from "@/hooks/useRoles";
import { SearchType } from "@/types/SearchType";
import { AdvancedSearchCriteria } from "@/types/User.types";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaButtonLink,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaInputSelect,
  VegaModal,
} from "@globalpayments/vega-react";
import { useRef } from "react";

export default function AdvancedUserSearchModal({
  defaultSearchParams,
  setSearchParams,
  isOpen,
  setIsOpen,
}: {
  defaultSearchParams: ReadonlyMap<UserSearchParamKeys, string>;
  setSearchParams: (partial: ReadonlyMap<UserSearchParamKeys, string>) => void;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) {
  const [currentSearchParams, mutateSearchParamsMap, , replaceSearchParamsMap] =
    useMap(
      () =>
        new Map<UserSearchParamKeys, string>([
          ...defaultSearchParams,
          ["searchType", SearchType.Advanced],
        ])
    );

  const advSearchForm = useRef<HTMLVegaFormElement>(null);
  const [roleOptions] = useRoleOptions([
    "Admin",
    "ApplicationAdmin",
    "GroupAdmin",
    "Merchant",
    "MerchantAdmin",
  ]);

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();

    const advancedSearchCriteria = e.detail as AdvancedSearchCriteria;

    setIsOpen(false);
    setSearchParams(
      new Map<UserSearchParamKeys, string>([
        ["firstName", advancedSearchCriteria.firstName],
        ["lastName", advancedSearchCriteria.lastName],
        ["role", advancedSearchCriteria.role],
        [
          "includeInactive",
          currentSearchParams.get("includeInactive") ?? "false",
        ],
        ["searchType", SearchType.Advanced],
        ["page", "1"],
        ["pageSize", currentSearchParams.get("pageSize") ?? "10"],
      ])
    );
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
          textPrimary="Advanced Search - User"
          textSecondary="Enter fields to find existing users."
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
                replaceSearchParamsMap(
                  new Map<UserSearchParamKeys, string>([
                    ["searchType", SearchType.Advanced],
                    ["pageSize", currentSearchParams.get("pageSize") ?? "10"],
                  ])
                );
              }}
            />
          </VegaBox>
          <VegaCard padding="size-16" variant="border">
            <VegaGrid column="2-auto" gap="size-16">
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">Name</VegaFont>
              </VegaBox>
              <VegaFlex gap="size-16">
                <VegaInput
                  id="firstName"
                  data-vega-form="firstName"
                  placeholder="First Name"
                  value={currentSearchParams.get("firstName") ?? ""}
                  onVegaChange={(e) => {
                    mutateSearchParamsMap("firstName", e.detail);
                  }}
                  maxLength={50}
                />
                <VegaInput
                  id="lastName"
                  data-vega-form="lastName"
                  placeholder="Last Name"
                  value={currentSearchParams.get("lastName") ?? ""}
                  onVegaChange={(e) => {
                    mutateSearchParamsMap("lastName", e.detail);
                  }}
                  maxLength={50}
                />
              </VegaFlex>
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">Role</VegaFont>
              </VegaBox>
              <VegaInputSelect
                vegaDropdownProps={{
                  resettable: true,
                }}
                id="role"
                data-vega-form="role"
                required={false}
                value={currentSearchParams.get("role") ?? ""}
                onVegaChange={(e) => {
                  mutateSearchParamsMap("role", e.detail.toString());
                }}
                source={roleOptions}
              />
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
