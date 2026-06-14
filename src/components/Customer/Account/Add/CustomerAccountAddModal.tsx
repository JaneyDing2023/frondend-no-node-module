"use client";

import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { CustomerAccountRoute } from "@/types/routes/CustomerAccountRoute";
import { useParams } from "next/navigation";
import { use, useState } from "react";
import CustomerAccountAddForm, {
  customerAccountAddSteps,
} from "./CustomerAccountAddForm";

export default function CustomerAccountAddModal({
  configurationRequest,
}: {
  configurationRequest: Promise<
    MerchantConfigurationResult<IMerchantAccountConfiguration>
  >;
}) {
  const configurationResponse = use(configurationRequest);
  const [showClose, setShowClose] = useState(true);
  const { push } = useRouter();
  const params = useParams<CustomerAccountRoute>();
  const basePageSearchParam = useBasePageSearchParams();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(`/${params.merchant}/customers/${params.id}/accounts/`);
      }}
      showCloseButton={showClose}
      contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) =>
        configurationResponse.isSuccessful ? (
          <ProgressTracker
            contentSlot={(
              step: number,
              setStep: SetStepDispatcher,
              setAllStepsComplete: VoidFunction,
              setHeader: SetHeaderDispatcher,
              setSubHeader: SetSubHeaderDispatcher
            ) => (
              <CustomerAccountAddForm
                merchantConfigurations={
                  configurationResponse.merchantConfigValues
                }
                step={step}
                setStep={setStep}
                setAllComplete={setAllStepsComplete}
                setHeader={setHeader}
                setSubHeader={setSubHeader}
                setShowCloseButton={setShowClose}
                onClose={onCancel}
                onCancel={onCancel}
                onDone={() => {
                  onFinish();
                  push(
                    `/${params.merchant}/customers?${basePageSearchParam.toString()}`
                  );
                }}
              />
            )}
            headerSlot={(children) => <div slot="modal-title">{children}</div>}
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
            onClose={onCancel}
          />
        )
      }
    />
  );
}
