"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { use } from "react";
import CustomerAccountCardSwipeForm from "./CustomerAccountCardSwipeForm";

export default function CustomerAccountCardSwipe({
  configurationRequest,
  customerRequest,
}: {
  configurationRequest: Promise<
    MerchantConfigurationResult<IMerchantAccountConfiguration>
  >;
  customerRequest: Promise<GetCustomerResponse>;
}) {
  const customerResponse = use(customerRequest);
  const configurationResponse = use(configurationRequest);
  const { back } = useRouter();
  const errorMessages = useConcatNonEmptyString([
    customerResponse.isSuccessful ? "" : customerResponse.message,
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
  ]);

  if (customerResponse.isSuccessful && configurationResponse.isSuccessful) {
    return (
      <CustomerAccountCardSwipeForm
        customer={customerResponse.customer}
        merchantConfigurations={configurationResponse.merchantConfigValues}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onBack={back}
        onCancel={() => {
          back();
          back();
        }}
      />
    );
  } else {
    <ErrorCard
      message={errorMessages}
      onClose={() => {
        back();
        back();
      }}
    />;
  }
}
