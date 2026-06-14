"use client";

import useObjectReducer from "@/hooks/useObjectReducer";
import { CreateCustomerAccount } from "@/types/CustomerAccount";
import { IBillingInformation } from "@/types/IBillingInformation";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import { VegaFlex, VegaForm } from "@globalpayments/vega-react";
import { useRef } from "react";
import AccountHolderForm from "../AccountHolderForm/AccountHolderForm";

export default function BillingAddressEntry({
  billingInformationDefault,
  merchantConfigurations,
  header,
  subHeader,
  onSubmit,
  actionButtonsFragment,
}: {
  billingInformationDefault: IBillingInformation;
  merchantConfigurations: IMerchantAccountConfiguration;
  header: string;
  subHeader: string;
  onSubmit: (data: Partial<CreateCustomerAccount>) => void;
  actionButtonsFragment: React.ReactNode;
}) {
  const [billingInformation, setBillingInformation] = useObjectReducer(
    billingInformationDefault || ({} as IBillingInformation)
  );
  const billingAddressEntryForm = useRef<HTMLVegaFormElement>(null);

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();
    const detail = e.detail as IBillingInformation;
    onSubmit({
      address: detail.address,
      city: detail.city,
      country: detail.country,
      firstName: detail.firstName,
      lastName: detail.lastName,
      middleName: detail.middleName,
      postal: detail.postal,
      state: detail.state,
    });
  };

  return (
    <VegaForm
      ref={billingAddressEntryForm}
      data-vega-form="billingAddressEntryForm"
      disableBlurValidation={true}
      onVegaFormSubmit={handleSubmit}
    >
      <VegaFlex direction="col" gap="size-20">
        <AccountHolderForm
          header={header}
          subHeader={subHeader}
          billingInformationDefault={billingInformation}
          merchantConfigurations={merchantConfigurations}
          updateAccountHolder={setBillingInformation}
        />
        {actionButtonsFragment}
      </VegaFlex>
    </VegaForm>
  );
}
