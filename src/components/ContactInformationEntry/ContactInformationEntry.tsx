"use client";

import useObjectReducer from "@/hooks/useObjectReducer";
import { CreateCustomerAccount } from "@/types/CustomerAccount";
import { IContact } from "@/types/IContact";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { VegaCountryCode } from "@globalpayments/vega";
import {
  VegaFlex,
  VegaForm,
  VegaInput,
  VegaInputPhoneNumber,
} from "@globalpayments/vega-react";
import PageCard from "../Page/PageCard";

export default function ContactInformationEntry({
  contactDefault,
  merchantConfigurations,
  header,
  subHeader,
  onSubmit,
  actionButtonsFragment,
}: {
  contactDefault: IContact;
  merchantConfigurations: IMerchantAccountConfiguration;
  header: string;
  subHeader: string;
  onSubmit: (data: Partial<CreateCustomerAccount>) => void;
  actionButtonsFragment: React.ReactNode;
}) {
  const [contact, setContact] = useObjectReducer<IContact>(contactDefault);

  return (
    <VegaForm
      disableBlurValidation={true}
      onVegaFormSubmit={(e) => {
        e.preventDefault();

        onSubmit(e.detail as IContact);
      }}
      data-vega-form="contactInformationEntryForm"
    >
      <VegaFlex direction="col" gap="size-20">
        <PageCard
          variant="border"
          header={header}
          headerVariant="font-h5"
          subHeader={subHeader}
        >
          <VegaFlex gap="size-24" direction="col">
            <VegaInput
              id="email"
              data-vega-form="email"
              label="Email Address"
              maxLength={50}
              type="email"
              required={merchantConfigurations.emailIsRequired}
              value={contact.email}
              onVegaChange={(e) =>
                setContact({ type: "change", prop: "email", value: e.detail })
              }
            />
            <VegaInputPhoneNumber
              data-vega-form="phone"
              required={merchantConfigurations.phoneNumberIsRequired}
              emptyValueEnabled={true}
              id="phone"
              label="Alternate Phone Number"
              countryCode={(contact?.phoneCountry as VegaCountryCode) || "US"}
              value={contact?.phone || ""}
              placeholder="(999) 999-9999"
              onVegaCountryChange={(e) => {
                setContact({
                  type: "change",
                  prop: "phoneCountry",
                  value: e.detail.countryCode,
                });
              }}
              onVegaChange={(e) => {
                setContact({
                  type: "change",
                  prop: "phone",
                  value: e.detail,
                });
              }}
            />
          </VegaFlex>
        </PageCard>
        {actionButtonsFragment}
      </VegaFlex>
    </VegaForm>
  );
}
