"use client";

import CustomerSelectionEntry from "@/components/CustomerSelectionEntry/CustomerSelectionEntry";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { ICustomer } from "@/types/ICustomer";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function PayorInformationForm({
  defaultProfileType,
  defaultCustomer,
  onSubmit,
}: {
  defaultProfileType: string;
  defaultCustomer: ICustomer | null;
  onSubmit: (customer: ICustomer, profileType: string) => void;
}) {
  return (
    <VegaFlex gap="size-16" direction="col">
      <CustomerSelectionEntry
        footer={
          <VegaFlex gap="size-8" justifyContent="end">
            <VegaButton
              id="payor-info-back-button"
              variant="primary"
              type="submit"
              label="Next"
              icon="fa-solid fa-chevron-right"
              iconAlign="right"
            />
          </VegaFlex>
        }
        currentRadioValue={defaultProfileType}
        merchantConfigurations={
          {
            firstNameIsRequired: true,
            lastNameIsRequired: true,
            emailIsRequired: true,
            addressIsRequired: true,
            cityIsRequired: true,
            stateIsRequired: true,
            zipIsRequired: true,
          } as IMerchantRequiredPayorFieldConfiguration
        }
        savedCustomer={defaultCustomer}
        isCustomerSelectionRequired={true}
        onSubmit={onSubmit}
      />
    </VegaFlex>
  );
}
