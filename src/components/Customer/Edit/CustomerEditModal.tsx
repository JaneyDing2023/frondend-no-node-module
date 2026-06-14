"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import CustomerEditContent, { editCustomerSteps } from "./CustomerEditContent";

export default function CustomerEditModal({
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
  const errorMessages = useConcatNonEmptyString([
    response.isSuccessful ? "" : response.message,
    configResponse.isSuccessful ? "" : configResponse.message,
  ]);

  return (
    <VegaModalWrapper
      onClose={() => {
        push(`/${params.merchant}/customers/${params.id}/details`);
      }}
      contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) =>
        response.isSuccessful && configResponse.isSuccessful ? (
          <ProgressTracker
            contentSlot={(
              step: number,
              setStep: SetStepDispatcher,
              setAllStepsComplete: VoidFunction,
              setHeader: SetHeaderDispatcher,
              setSubHeader: SetSubHeaderDispatcher
            ) => (
              <CustomerEditContent
                defaultCustomer={response.customer}
                merchantConfigurations={configResponse.merchantConfigValues}
                onCancel={onCancel}
                onDone={() => {
                  onFinish();
                  push(
                    `/${
                      params.merchant
                    }/customers?${basePageSearchParams.toString()}`
                  );
                }}
                step={step}
                setStep={setStep}
                setAllComplete={setAllStepsComplete}
                setHeader={setHeader}
                setSubHeader={setSubHeader}
              />
            )}
            headerSlot={(children) => <div slot="modal-title">{children}</div>}
            steps={editCustomerSteps}
          />
        ) : (
          <ErrorCard message={errorMessages} onClose={onCancel} />
        )
      }
    />
  );
}
