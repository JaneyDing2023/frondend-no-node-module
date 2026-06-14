"use client";

import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { BillRoute } from "@/types/routes/BillRoute";
import { useParams } from "next/navigation";
import { useState } from "react";
import DeleteBillContent, { deleteBillSteps } from "./DeleteBillContent";

export default function DeleteBillModal() {
  const [showClose, setShowClose] = useState(true);
  const { push } = useRouter();
  const params = useParams<BillRoute>();
  const basePageSearchParams = useBasePageSearchParams();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(`/${params.merchant}/management/bills/${params.id}/details`);
      }}
      contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) => (
        <ProgressTracker
          contentSlot={(
            step: number,
            setStep: SetStepDispatcher,
            setAllStepsComplete: VoidFunction,
            setHeader: SetHeaderDispatcher,
            setSubHeader: SetSubHeaderDispatcher
          ) => (
            <DeleteBillContent
              onCancel={onCancel}
              onDone={() => {
                onFinish();
                push(
                  `/${params.merchant}/management/bills?${basePageSearchParams.toString()}`
                );
              }}
              step={step}
              setStep={setStep}
              setAllComplete={setAllStepsComplete}
              setHeader={setHeader}
              setSubHeader={setSubHeader}
              setShowCloseButton={setShowClose}
            />
          )}
          headerSlot={(children) => <div slot="modal-title">{children}</div>}
          steps={deleteBillSteps}
        />
      )}
      showCloseButton={showClose}
    />
  );
}
