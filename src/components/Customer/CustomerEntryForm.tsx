"use client";

import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { ICustomer } from "@/types/ICustomer";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { VegaCountryCode } from "@globalpayments/vega";
import {
  VegaBox,
  VegaFlex,
  VegaGrid,
  VegaInput,
  VegaInputPhoneNumber,
} from "@globalpayments/vega-react";
import { useEffect, useRef } from "react";
import CountryInputSelect from "../Common/CountryInputSelect";
import StateInputSelect from "../Common/StateInputSelect";
import PageCard from "../Page/PageCard";

export default function CustomerEntryForm({
  customer,
  merchantConfigurations,
  customerUpdater,
}: {
  customer?: ICustomer;
  merchantConfigurations: IMerchantRequiredPayorFieldConfiguration;
  customerUpdater: ObjectReducerDispatch<ICustomer>;
}) {
  const inputRef = useRef<HTMLVegaInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.doFocus();
    }
  }, []);

  return (
    <VegaFlex gap="size-20" direction="col">
      <PageCard variant="border" header="Personal Information">
        <VegaGrid column={3} row={1} gap="size-16">
          <VegaInput
            id="firstName"
            data-vega-form="firstName"
            label="First Name"
            ref={inputRef}
            value={customer?.firstName || ""}
            required={merchantConfigurations.firstNameIsRequired}
            maxLength={50}
            onVegaChange={(e) =>
              customerUpdater({
                type: "change",
                prop: "firstName",
                value: e.detail,
              })
            }
          />
          <VegaInput
            id="middleName"
            data-vega-form="middleName"
            label="Middle Name"
            required={merchantConfigurations.middleNameIsRequired}
            maxLength={50}
            value={customer?.middleName || ""}
            onVegaChange={(e) =>
              customerUpdater({
                type: "change",
                prop: "middleName",
                value: e.detail,
              })
            }
          />
          <VegaInput
            id="lastName"
            data-vega-form="lastName"
            label="Last Name"
            required={merchantConfigurations.lastNameIsRequired}
            maxLength={50}
            value={customer?.lastName || ""}
            onVegaChange={(e) =>
              customerUpdater({
                type: "change",
                prop: "lastName",
                value: e.detail,
              })
            }
          />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Address and Location">
        <VegaGrid column={2} row={3} gap="size-16">
          <VegaBox gridColumn="1 / span 2">
            <VegaInput
              id="address"
              data-vega-form="address"
              label="Address"
              required={merchantConfigurations.addressIsRequired}
              maxLength={100}
              value={customer?.address || ""}
              onVegaChange={(e) =>
                customerUpdater({
                  type: "change",
                  prop: "address",
                  value: e.detail,
                })
              }
            />
          </VegaBox>
          <VegaInput
            id="city"
            data-vega-form="city"
            label="City"
            required={merchantConfigurations.cityIsRequired}
            maxLength={50}
            value={customer?.city || ""}
            onVegaChange={(e) =>
              customerUpdater({
                type: "change",
                prop: "city",
                value: e.detail,
              })
            }
          />
          <StateInputSelect
            isResettable={true}
            defaultValue={customer?.state || ""}
            country={customer?.country || "US"}
            updater={customerUpdater}
            required={merchantConfigurations.stateIsRequired}
          />
          <CountryInputSelect
            isResettable={true}
            updater={customerUpdater}
            defaultValue={customer?.country || "US"}
          />
          <VegaInput
            id="postal"
            data-vega-form="postal"
            label="Postal Code"
            required={merchantConfigurations.zipIsRequired}
            maxLength={10}
            value={customer?.postal || ""}
            onVegaChange={(e) =>
              customerUpdater({
                type: "change",
                prop: "postal",
                value: e.detail,
              })
            }
          />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Contact Information">
        <VegaGrid column={2} row={2} gap="size-16">
          <VegaBox gridColumn="1 / span 2">
            <VegaInput
              id="email"
              data-vega-form="email"
              label="Email Address"
              required={merchantConfigurations.emailIsRequired}
              maxLength={100}
              type="email"
              value={customer?.email || ""}
              onVegaChange={(e) =>
                customerUpdater({
                  type: "change",
                  prop: "email",
                  value: e.detail,
                })
              }
            />
          </VegaBox>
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
              customerUpdater({
                type: "change",
                prop: "mobilePhoneCountry",
                value: e.detail.countryCode,
              });
            }}
            onVegaChange={(e) => {
              customerUpdater({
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
            countryCode={(customer?.phoneCountry as VegaCountryCode) || "US"}
            value={customer?.phone || ""}
            placeholder="(999) 999-9999"
            onVegaCountryChange={(e) => {
              customerUpdater({
                type: "change",
                prop: "phoneCountry",
                value: e.detail.countryCode,
              });
            }}
            onVegaChange={(e) => {
              customerUpdater({
                type: "change",
                prop: "phone",
                value: e.detail,
              });
            }}
          />
        </VegaGrid>
      </PageCard>
    </VegaFlex>
  );
}
