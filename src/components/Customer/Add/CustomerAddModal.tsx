"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useRouter } from "@/i18n/navigation";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { use } from "react";
import CustomerAddContent, { addCustomerSteps } from "./CustomerAddContent";

export default function CustomerAddModal({
  configRequest,
}: {
  configRequest: Promise<
    MerchantConfigurationResult<IMerchantRequiredPayorFieldConfiguration>
  >;
}) {
  const configResponse = use(configRequest);
  const { back } = useRouter();

  return (
    <VegaModalWrapper
      onClose={back}
      contentSlot={(onCancel: VoidFunction) =>
        configResponse.isSuccessful ? (
          <ProgressTracker
            contentSlot={(
              step: number,
              setStep: SetStepDispatcher,
              setAllStepsComplete: VoidFunction,
              setHeader: SetHeaderDispatcher,
              setSubHeader: SetSubHeaderDispatcher
            ) => (
              <CustomerAddContent
                merchantConfigurations={configResponse.merchantConfigValues}
                onCancel={onCancel}
                onDone={onCancel}
                step={step}
                setStep={setStep}
                setAllComplete={setAllStepsComplete}
                setHeader={setHeader}
                setSubHeader={setSubHeader}
              />
            )}
            headerSlot={(children) => <div slot="modal-title">{children}</div>}
            steps={addCustomerSteps}
          />
        ) : (
          <ErrorCard
            message={configResponse.message ?? ""}
            onClose={onCancel}
          />
        )
      }
    />
  );
}
