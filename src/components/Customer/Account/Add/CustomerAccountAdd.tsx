"use client";

import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use } from "react";
import CustomerAccountAddForm, {
  customerAccountAddSteps,
} from "./CustomerAccountAddForm";

export default function CustomerAccountAdd({
  configurationRequest,
}: {
  configurationRequest: Promise<
    MerchantConfigurationResult<IMerchantAccountConfiguration>
  >;
}) {
  const configurationResponse = use(configurationRequest);
  const { push } = useRouter();
  const params = useParams<CustomerRoute>();
  const basePageSearchParam = useBasePageSearchParams();

  const done = () => {
    push(`/${params.merchant}/customers/${params.id}/accounts/`);
  };

  return configurationResponse.isSuccessful ? (
    <ProgressTracker
      contentSlot={(
        step: number,
        setStep: SetStepDispatcher,
        setAllComplete: VoidFunction,
        setHeader: SetHeaderDispatcher,
        setSubHeader: SetSubHeaderDispatcher
      ) => (
        <CustomerAccountAddForm
          merchantConfigurations={configurationResponse.merchantConfigValues}
          step={step}
          setStep={setStep}
          setAllComplete={setAllComplete}
          setHeader={setHeader}
          setSubHeader={setSubHeader}
          onClose={done}
          onCancel={done}
          onDone={() => {
            push(
              `/${params.merchant}/customers?${basePageSearchParam.toString()}`
            );
          }}
        />
      )}
      headerSlot={(children) => (
        <VegaBox margin={{ bottom: "size-24" }}>{children}</VegaBox>
      )}
      steps={customerAccountAddSteps}
    />
  ) : (
    <ErrorCard
      headerSlot={
        <div slot="modal-title">
          <PageHeader
            textPrimary="New Payment Method"
            textSecondary="Add a payment method for your customer."
          />
        </div>
      }
      message={
        configurationResponse.message ??
        "Error retrieving merchant configurations."
      }
      onClose={done}
    />
  );
}
