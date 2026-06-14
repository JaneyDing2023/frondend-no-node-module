"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerAccountResponse } from "@/types/GetCustomerAccountsResponse";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use, useState } from "react";
import CustomerAccountEditForm from "./CustomerAccountEditForm";

export default function CustomerAccountEditModal({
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
  const [open, setOpen] = useState(true);
  const { back, push } = useRouter();
  const params = useParams<CustomerRoute>();
  const errorMessages = useConcatNonEmptyString([
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
    customerAccountResponse.isSuccessful ? "" : customerAccountResponse.message,
  ]);

  const handleBackClick = () => {
    setOpen(false);
    push(`/${params.merchant}/customers/${params.id}/accounts/`);
  };

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        setOpen(false);
        back();
        return true;
      }}
      size={{ XL: "50%" }}
    >
      {customerAccountResponse.isSuccessful &&
      configurationResponse.isSuccessful ? (
        <CustomerAccountEditForm
          customerAccount={customerAccountResponse?.account}
          merchantConfigurations={configurationResponse.merchantConfigValues}
          headerSlotRender={(children) => (
            <div slot="modal-title">{children}</div>
          )}
          onBack={handleBackClick}
          onCancel={handleBackClick}
        />
      ) : (
        <ErrorCard message={errorMessages} onClose={handleBackClick} />
      )}
    </VegaModal>
  );
}
