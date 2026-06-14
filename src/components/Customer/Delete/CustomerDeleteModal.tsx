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
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import CustomerDeleteContent, {
  deleteCustomerSteps,
} from "./CustomerDeleteContent";

export default function CustomerDeleteModal({
  request,
}: {
  request: Promise<GetCustomerResponse>;
}) {
  const response = use(request);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<CustomerRoute>();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(`/${params.merchant}/customers/${params.id}/details`);
      }}
      contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) =>
        response.isSuccessful ? (
          <ProgressTracker
            contentSlot={(
              step: number,
              setStep: SetStepDispatcher,
              setAllStepsComplete: VoidFunction,
              setHeader: SetHeaderDispatcher,
              setSubHeader: SetSubHeaderDispatcher
            ) => (
              <CustomerDeleteContent
                customer={response.customer}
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
            steps={deleteCustomerSteps}
          />
        ) : (
          <ErrorCard message={response.message} onClose={onCancel} />
        )
      }
    />
  );
}
