"use client";

import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { GetCustomerAccountsResponse } from "@/types/GetCustomerAccountsResponse";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use, useState } from "react";
import CustomerAccountDisplay from "./CustomerAccountDisplay";

export default function CustomerAccountsModal({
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
  const { push } = useRouter();
  const params = useParams();
  const basePageSearchParam = useBasePageSearchParams();
  const [open, setOpen] = useState(true);
  const customerResponse = use(customerRequest);
  const customerAccountsResponse = use(customerAccountRequest);
  const configurationResponse = use(configurationRequest);
  const userGroupResponse = use(userGroupRequest);

  const handleModalClose = () => {
    setOpen(false);
    push(`/${params.merchant}/customers?${basePageSearchParam.toString()}`);
  };

  const errorMessages = useConcatNonEmptyString([
    customerResponse.isSuccessful ? "" : customerResponse.message,
    customerAccountsResponse.isSuccessful
      ? ""
      : customerAccountsResponse.message,
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
    ,
    userGroupResponse.isSuccessful ? "" : userGroupResponse.message,
  ]);

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        handleModalClose();
        return true;
      }}
    >
      {customerResponse.isSuccessful &&
      customerAccountsResponse.isSuccessful &&
      configurationResponse.isSuccessful &&
      userGroupResponse.isSuccessful ? (
        <CustomerAccountDisplay
          achAccounts={customerAccountsResponse.achCustomerAccounts}
          creditAccounts={customerAccountsResponse.creditCardCustomerAccounts}
          customer={customerResponse.customer}
          configurations={configurationResponse.merchantConfigValues}
          debitAccounts={customerAccountsResponse.debitCardCustomerAccounts}
          headerSlot={(children) => <div slot="modal-title">{children}</div>}
          onClose={handleModalClose}
          userGroup={userGroupResponse}
        />
      ) : (
        <ErrorCard
          headerSlot={
            <div slot="modal-title">
              <PageHeader
                textPrimary="Payment Accounts"
                textSecondary="Edit, delete payment methods, or indicate customer's primary payment method."
              />
            </div>
          }
          message={errorMessages}
          onClose={handleModalClose}
        />
      )}
    </VegaModal>
  );
}
