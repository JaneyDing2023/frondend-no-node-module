"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { VegaModal } from "@globalpayments/vega-react";
import { use, useState } from "react";
import CustomerAccountCardSwipeForm from "./CustomerAccountCardSwipeForm";

export default function CustomerAccountCardSwipeModal({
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
  const [open, setOpen] = useState(true);
  const { back } = useRouter();
  const errorMessages = useConcatNonEmptyString([
    customerResponse.isSuccessful ? "" : customerResponse.message,
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
  ]);

  const handleBackClick = () => {
    setOpen(false);
    back();
  };

  const handleCancelClick = () => {
    setOpen(false);
    back();
    back();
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
      {customerResponse.isSuccessful && configurationResponse.isSuccessful ? (
        <CustomerAccountCardSwipeForm
          customer={customerResponse.customer}
          merchantConfigurations={configurationResponse.merchantConfigValues}
          headerSlotRender={(children) => (
            <div slot="modal-title">{children}</div>
          )}
          onBack={handleBackClick}
          onCancel={handleCancelClick}
        />
      ) : (
        <ErrorCard message={errorMessages} onClose={handleCancelClick} />
      )}
    </VegaModal>
  );
}
