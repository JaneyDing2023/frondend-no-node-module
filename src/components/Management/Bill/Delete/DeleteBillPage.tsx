"use client";

import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { BillRoute } from "@/types/routes/BillRoute";
import { useParams } from "next/navigation";
import DeleteBillContent, { deleteBillSteps } from "./DeleteBillContent";

export default function DeleteBillPage() {
  const { push } = useRouter();
  const params = useParams<BillRoute>();
  const basePageSearchParams = useBasePageSearchParams();

  return (
    <ProgressTracker
      contentSlot={(
        step: number,
        setStep: SetStepDispatcher,
        setAllStepsComplete: VoidFunction,
        setHeader: SetHeaderDispatcher,
        setSubHeader: SetSubHeaderDispatcher
      ) => (
        <DeleteBillContent
          onCancel={() => {
            push(`/${params.merchant}/management/bills/${params.id}/details`);
          }}
          onDone={() => {
            push(
              `/${params.merchant}/management/bills?${basePageSearchParams.toString()}`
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
      steps={deleteBillSteps}
    />
  );
}
