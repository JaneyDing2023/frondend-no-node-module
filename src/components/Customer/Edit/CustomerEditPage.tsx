"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use } from "react";
import CustomerEditContent, { editCustomerSteps } from "./CustomerEditContent";

export default function CustomerEditPage({
  request,
  configRequest,
}: {
  request: Promise<GetCustomerResponse>;
  configRequest: Promise<
    MerchantConfigurationResult<IMerchantRequiredPayorFieldConfiguration>
  >;
}) {
  const response = use(request);
  const configResponse = use(configRequest);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<CustomerRoute>();
  const navigate = () =>
    push(`/${params.merchant}/customers/${params.id}/details`);
  const errorMessages = useConcatNonEmptyString([
    response.isSuccessful ? "" : response.message,
    configResponse.isSuccessful ? "" : configResponse.message,
  ]);

  return response.isSuccessful && configResponse.isSuccessful ? (
    <ProgressTracker
      contentSlot={(
        step: number,
        setStep: SetStepDispatcher,
        setAllComplete: VoidFunction,
        setHeader: SetHeaderDispatcher,
        setSubHeader: SetSubHeaderDispatcher
      ) => (
        <CustomerEditContent
          defaultCustomer={response.customer}
          merchantConfigurations={configResponse.merchantConfigValues}
          onCancel={navigate}
          onDone={() => {
            push(
              `/${params.merchant}/customers?${basePageSearchParams.toString()}`
            );
          }}
          step={step}
          setStep={setStep}
          setAllComplete={setAllComplete}
          setHeader={setHeader}
          setSubHeader={setSubHeader}
        />
      )}
      headerSlot={(children) => (
        <VegaBox margin={{ bottom: "size-24" }}>{children}</VegaBox>
      )}
      steps={editCustomerSteps}
    />
  ) : (
    <ErrorCard message={errorMessages} onClose={navigate} />
  );
}
