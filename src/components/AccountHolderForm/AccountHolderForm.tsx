"use client";

import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { IBillingInformation } from "@/types/IBillingInformation";
import { IMerchantAccountHolderConfiguration } from "@/types/configurations/IMerchantAccountHolderConfiguration";
import { VegaBox, VegaGrid, VegaInput } from "@globalpayments/vega-react";
import CountryInputSelect from "../Common/CountryInputSelect";
import StateInputSelect from "../Common/StateInputSelect";
import PageCard from "../Page/PageCard";

export default function AccountHolderForm({
  billingInformationDefault,
  merchantConfigurations,
  header,
  subHeader,
  updateAccountHolder,
}: {
  billingInformationDefault?: IBillingInformation;
  merchantConfigurations: IMerchantAccountHolderConfiguration;
  header?: string;
  subHeader?: string;
  updateAccountHolder: ObjectReducerDispatch<IBillingInformation>;
}) {
  return (
    <PageCard
      variant="border"
      header={header || ""}
      headerVariant="font-h5"
      subHeader={subHeader}
    >
      <VegaGrid column={3} gap="size-16">
        <VegaInput
          id="firstName"
          data-vega-form="firstName"
          label="First Name"
          maxLength={50}
          required={merchantConfigurations.firstNameIsRequired}
          value={billingInformationDefault?.firstName || ""}
          onVegaChange={(e) =>
            updateAccountHolder({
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
          maxLength={50}
          required={merchantConfigurations.middleNameIsRequired}
          value={billingInformationDefault?.middleName || ""}
          onVegaChange={(e) =>
            updateAccountHolder({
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
          maxLength={50}
          required={merchantConfigurations.lastNameIsRequired}
          value={billingInformationDefault?.lastName || ""}
          onVegaChange={(e) =>
            updateAccountHolder({
              type: "change",
              prop: "lastName",
              value: e.detail,
            })
          }
        />
        <VegaBox gridColumn="1 / span 3">
          <VegaInput
            id="address"
            data-vega-form="address"
            label="Address"
            maxLength={100}
            required={merchantConfigurations.addressIsRequired}
            value={billingInformationDefault?.address || ""}
            onVegaChange={(e) =>
              updateAccountHolder({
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
          maxLength={50}
          required={merchantConfigurations.cityIsRequired}
          value={billingInformationDefault?.city || ""}
          onVegaChange={(e) =>
            updateAccountHolder({
              type: "change",
              prop: "city",
              value: e.detail,
            })
          }
        />
        <StateInputSelect
          isResettable={true}
          defaultValue={billingInformationDefault?.state || ""}
          country={billingInformationDefault?.country || "US"}
          updater={updateAccountHolder}
          required={merchantConfigurations.stateIsRequired}
        />
        <VegaInput
          id="postal"
          data-vega-form="postal"
          label="Postal Code"
          maxLength={10}
          required={merchantConfigurations.zipIsRequired}
          value={billingInformationDefault?.postal || ""}
          onVegaChange={(e) =>
            updateAccountHolder({
              type: "change",
              prop: "postal",
              value: e.detail,
            })
          }
        />
        <VegaBox gridColumn="1 / span 3">
          <CountryInputSelect
            isResettable={true}
            updater={updateAccountHolder}
            defaultValue={billingInformationDefault?.country || "US"}
          />
        </VegaBox>
      </VegaGrid>
    </PageCard>
  );
}
