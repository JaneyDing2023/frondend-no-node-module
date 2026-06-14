"use client";

import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { GetCustomerAccountsResponse } from "@/types/GetCustomerAccountsResponse";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { VegaBox } from "@globalpayments/vega-react";
import { use } from "react";
import CustomerAccountDisplay from "./CustomerAccountDisplay";

export default function CustomerAccounts({
  customerRequest,
  customerAccountRequest,
  configurationRequest,
  userGroupRequest,
}: {
  customerRequest: Promise<GetCustomerResponse>;
  customerAccountRequest: Promise<GetCustomerAccountsResponse>;
  configurationRequest: Promise<
    MerchantConfigurationResult<IMerchantPaymentConfiguration>
  >;
  userGroupRequest: Promise<UserGroupResponse>;
}) {
  const { back } = useRouter();
  const customerResponse = use(customerRequest);
  const customerAccountsResponse = use(customerAccountRequest);
  const configurationResponse = use(configurationRequest);
  const userGroupResponse = use(userGroupRequest);

  const errorMessages = useConcatNonEmptyString([
    customerResponse.isSuccessful ? "" : customerResponse.message,
    customerAccountsResponse.isSuccessful
      ? ""
      : customerAccountsResponse.message,
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
    userGroupResponse.isSuccessful ? "" : userGroupResponse.message,
  ]);

  if (
    customerResponse.isSuccessful &&
    customerAccountsResponse.isSuccessful &&
    configurationResponse.isSuccessful &&
    userGroupResponse.isSuccessful
  ) {
    return (
      <CustomerAccountDisplay
        achAccounts={customerAccountsResponse.achCustomerAccounts}
        creditAccounts={customerAccountsResponse.creditCardCustomerAccounts}
        customer={customerResponse.customer}
        configurations={configurationResponse.merchantConfigValues}
        debitAccounts={customerAccountsResponse.debitCardCustomerAccounts}
        userGroup={userGroupResponse}
        headerSlot={(children) => (
          <VegaBox margin={{ bottom: "size-12" }}>{children}</VegaBox>
        )}
        onClose={back}
      />
    );
  } else {
    return (
      <ErrorCard
        headerSlot={
          <PageHeader
            textPrimary="Payment Accounts"
            textSecondary="Edit, delete payment methods, or indicate customer's primary payment method."
          />
        }
        message={errorMessages}
        onClose={back}
      />
    );
  }
}
