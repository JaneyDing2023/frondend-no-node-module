"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerAccountResponse } from "@/types/GetCustomerAccountsResponse";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use } from "react";
import CustomerAccountEditForm from "./CustomerAccountEditForm";

export default function CustomerAccountEdit({
  configurationRequest,
  customerAccountRequest,
}: {
  configurationRequest: Promise<
    MerchantConfigurationResult<IMerchantAccountConfiguration>
  >;
  customerAccountRequest: Promise<GetCustomerAccountResponse>;
}) {
  const configurationResponse = use(configurationRequest);
  const customerAccountResponse = use(customerAccountRequest);
  const { push } = useRouter();
  const params = useParams<CustomerRoute>();
  const errorMessages = useConcatNonEmptyString([
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
    customerAccountResponse.isSuccessful ? "" : customerAccountResponse.message,
  ]);

  const pushUserToAccounts = () => {
    push(`/${params.merchant}/customers/${params.id}/accounts/`);
  };

  return customerAccountResponse.isSuccessful &&
    configurationResponse.isSuccessful ? (
    <CustomerAccountEditForm
      customerAccount={customerAccountResponse?.account}
      merchantConfigurations={configurationResponse.merchantConfigValues}
      headerSlotRender={(children) => (
        <VegaBox margin={{ bottom: "size-16" }}>{children}</VegaBox>
      )}
      onBack={pushUserToAccounts}
      onCancel={pushUserToAccounts}
    />
  ) : (
    <ErrorCard message={errorMessages} onClose={pushUserToAccounts} />
  );
}
