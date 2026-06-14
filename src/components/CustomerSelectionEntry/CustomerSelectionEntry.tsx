"use client";

import CustomerSelector from "@/components/Customer/CustomerSelector";
import PageCard from "@/components/Page/PageCard";
import useCountryNames from "@/hooks/useCountryNames";
import useObjectReducer from "@/hooks/useObjectReducer";
import { ICustomer } from "@/types/ICustomer";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { VegaCountryCode } from "@globalpayments/vega";
import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaInputPhoneNumber,
  VegaRadio,
  VegaRadioGroup,
} from "@globalpayments/vega-react";
import { isEmpty, not } from "ramda";
import React, { useMemo, useState } from "react";
import { v4 } from "uuid";
import CountryInputSelect from "../Common/CountryInputSelect";
import StateInputSelect from "../Common/StateInputSelect";
import CustomerCard from "./CustomerCard";

type CustomerSelectionEntryProps<T extends boolean | undefined> = {
  footer: React.ReactElement;
  currentRadioValue: string;
  merchantConfigurations: IMerchantRequiredPayorFieldConfiguration;
  isCustomerSelectionRequired?: T;
  savedCustomer?: ICustomer | null;
  onSubmit: (
    value: T extends true ? ICustomer : ICustomer | null,
    radioValue: string
  ) => void;
};

export default function CustomerSelectionEntry<
  T extends boolean | undefined = boolean,
>({
  footer,
  currentRadioValue,
  merchantConfigurations,
  savedCustomer,
  isCustomerSelectionRequired,
  onSubmit,
}: CustomerSelectionEntryProps<T>) {
  const [radioValue, setRadioValue] = useState(currentRadioValue);
  const [customer, setCustomer] = useObjectReducer<ICustomer>(
    savedCustomer ?? ({} as ICustomer)
  );

  const [, , getCountryName] = useCountryNames();
  const country = useMemo(
    () => getCountryName(customer.country || "N/A"),
    [customer.country, getCountryName]
  );

  return (
    <VegaForm
      onVegaFormSubmit={(e) => {
        e.preventDefault();
        onSubmit(
          {
            ...customer,
            merchantCustomerId:
              radioValue === "new" ? v4() : customer.merchantCustomerId,
          },
          radioValue
        );
      }}
      data-vega-form="customerInformationForm"
    >
      <VegaFlex direction="col" gap="size-20">
        <VegaCard>
          <PageCard
            variant="border"
            header="Customer Type"
            headerVariant="font-h5"
            subHeader={`Select or enter a customer to tie this bill to their account${isCustomerSelectionRequired ? "." : ", or proceed without selecting a customer."}`}
            subHeaderVariant="font-footnote1-short"
          >
            <VegaRadioGroup
              vegaFlexProp={{
                gap: "size-8",
                direction: "col",
              }}
              value={radioValue}
              onVegaChange={(e) => {
                setRadioValue(e.detail);
                setCustomer({
                  type: "reset",
                  partial: e.detail === "existing" ? (savedCustomer ?? {}) : {},
                });
              }}
            >
              <VegaRadio value="existing">
                Customer has an existing profile
              </VegaRadio>
              <VegaRadio value="new">Create new customer profile</VegaRadio>
            </VegaRadioGroup>
          </PageCard>
        </VegaCard>
        {radioValue === "existing" ? (
          <>
            <PageCard
              variant="border"
              header={
                <VegaFlex gap="size-4">
                  <VegaFont variant="font-h5">Select a Customer</VegaFont>
                  {isCustomerSelectionRequired ? (
                    <VegaFont color="text-error">*</VegaFont>
                  ) : null}
                </VegaFlex>
              }
              headerVariant="font-h5"
              subHeader="Search a customer to tie this bill to their account."
              subHeaderVariant="font-footnote1-short"
            >
              <CustomerSelector
                customer={customer.customerId ? customer : null}
                isRequired={isCustomerSelectionRequired}
                updateSelectedCustomer={(c) =>
                  setCustomer({ type: "evolve", partial: { ...c } })
                }
              />
              {not(isEmpty(customer)) ? (
                <CustomerCard customer={customer} country={country} />
              ) : null}
            </PageCard>
          </>
        ) : (
          <PageCard
            variant="border"
            header="Customer Information"
            headerVariant="font-h5"
            subHeader="Manually add your customer information below to create a new profile."
            subHeaderVariant="font-footnote1-short"
          >
            <VegaFlex direction="col" gap="size-16">
              <VegaGrid column={5} row={1} gap="size-16">
                <VegaBox gridColumn="1 / span 2">
                  <VegaInput
                    id="firstName"
                    data-vega-form="firstName"
                    label="First Name"
                    value={customer?.firstName || ""}
                    required={merchantConfigurations.firstNameIsRequired}
                    maxLength={50}
                    onVegaChange={(e) => {
                      setCustomer({
                        type: "change",
                        prop: "firstName",
                        value: e.detail,
                      });
                    }}
                  />
                </VegaBox>
                <VegaBox gridColumn="3 / span 1">
                  <VegaInput
                    id="middleName"
                    data-vega-form="middleName"
                    label="Middle Name"
                    required={merchantConfigurations.middleNameIsRequired}
                    maxLength={50}
                    value={customer?.middleName || ""}
                    onVegaChange={(e) =>
                      setCustomer({
                        type: "change",
                        prop: "middleName",
                        value: e.detail,
                      })
                    }
                  />
                </VegaBox>
                <VegaBox gridColumn="4 / span 2">
                  <VegaInput
                    id="lastName"
                    data-vega-form="lastName"
                    label="Last Name"
                    required={merchantConfigurations.lastNameIsRequired}
                    maxLength={50}
                    value={customer?.lastName || ""}
                    onVegaChange={(e) =>
                      setCustomer({
                        type: "change",
                        prop: "lastName",
                        value: e.detail,
                      })
                    }
                  />
                </VegaBox>
              </VegaGrid>
              <VegaGrid column={1} row={1} gap="size-16">
                <VegaInput
                  id="address"
                  data-vega-form="address"
                  label="Address"
                  required={merchantConfigurations.addressIsRequired}
                  maxLength={100}
                  value={customer?.address || ""}
                  onVegaChange={(e) =>
                    setCustomer({
                      type: "change",
                      prop: "address",
                      value: e.detail,
                    })
                  }
                />
              </VegaGrid>
              <VegaGrid column={4} row={1} gap="size-16">
                <VegaBox gridColumn="1 / span 2">
                  <VegaInput
                    id="city"
                    data-vega-form="city"
                    label="City"
                    required={merchantConfigurations.cityIsRequired}
                    maxLength={50}
                    value={customer?.city || ""}
                    onVegaChange={(e) =>
                      setCustomer({
                        type: "change",
                        prop: "city",
                        value: e.detail,
                      })
                    }
                  />
                </VegaBox>

                <StateInputSelect
                  isResettable={true}
                  defaultValue={customer?.state || ""}
                  country={customer.country || "US"}
                  updater={setCustomer}
                  required={merchantConfigurations.stateIsRequired}
                />

                <VegaInput
                  id="postal"
                  data-vega-form="postal"
                  label="Postal Code"
                  required={merchantConfigurations.zipIsRequired}
                  maxLength={10}
                  value={customer?.postal || ""}
                  onVegaChange={(e) =>
                    setCustomer({
                      type: "change",
                      prop: "postal",
                      value: e.detail,
                    })
                  }
                />
              </VegaGrid>

              <CountryInputSelect
                isResettable={true}
                updater={setCustomer}
                defaultValue={customer?.country || "US"}
              />

              <VegaInput
                id="email"
                data-vega-form="email"
                label="Email Address"
                required={merchantConfigurations.emailIsRequired}
                maxLength={100}
                type="email"
                value={customer?.email || ""}
                onVegaChange={(e) =>
                  setCustomer({
                    type: "change",
                    prop: "email",
                    value: e.detail,
                  })
                }
              />
              <VegaGrid column={2} row={1} gap="size-16">
                <VegaInputPhoneNumber
                  data-vega-form="mobilePhone"
                  required={merchantConfigurations.mobilePhoneNumberIsRequired}
                  emptyValueEnabled={true}
                  id="mobilePhone"
                  label="Mobile Phone Number"
                  countryCode={
                    (customer?.mobilePhoneCountry as VegaCountryCode) || "US"
                  }
                  value={customer?.mobilePhone || ""}
                  placeholder="(999) 999-9999"
                  onVegaCountryChange={(e) => {
                    setCustomer({
                      type: "change",
                      prop: "mobilePhoneCountry",
                      value: e.detail.countryCode,
                    });
                  }}
                  onVegaChange={(e) => {
                    setCustomer({
                      type: "change",
                      prop: "mobilePhone",
                      value: e.detail,
                    });
                  }}
                />
                <VegaInputPhoneNumber
                  data-vega-form="phone"
                  required={merchantConfigurations.phoneNumberIsRequired}
                  emptyValueEnabled={true}
                  id="phone"
                  label="Alternate Phone Number"
                  countryCode={
                    (customer?.phoneCountry as VegaCountryCode) || "US"
                  }
                  value={customer?.phone || ""}
                  placeholder="(999) 999-9999"
                  onVegaCountryChange={(e) => {
                    setCustomer({
                      type: "change",
                      prop: "phoneCountry",
                      value: e.detail.countryCode,
                    });
                  }}
                  onVegaChange={(e) => {
                    setCustomer({
                      type: "change",
                      prop: "phone",
                      value: e.detail,
                    });
                  }}
                />
              </VegaGrid>
            </VegaFlex>
          </PageCard>
        )}
        {footer}
      </VegaFlex>
    </VegaForm>
  );
}
