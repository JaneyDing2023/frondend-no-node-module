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
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { useParams } from "next/navigation";
import { use, useState } from "react";
import AddApiCredentialsContent, {
  addCredentialsSteps,
} from "./AddApiCredentialsContent";

export default function AddApiCredentialsModal({
  request,
}: {
  request: Promise<UserResponse>;
}) {
  const response = use(request);
  const [showClose, setShowClose] = useState(true);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<UserRoute>();
  const navigate = () =>
    push(
      `/${params.merchant}/management/credentials?${basePageSearchParams.toString()}`
    );

  return (
    <VegaModalWrapper
      onClose={navigate}
      contentSlot={(onCancel: VoidFunction) =>
        response.isSuccessful ? (
          <ProgressTracker
            contentSlot={(
              step: number,
              setStep: SetStepDispatcher,
              setAllComplete: VoidFunction,
              setHeader: SetHeaderDispatcher,
              setSubHeader: SetSubHeaderDispatcher
            ) => (
              <AddApiCredentialsContent
                userGroupId={response.user.userGroupId}
                onCancel={onCancel}
                step={step}
                setStep={setStep}
                setAllComplete={setAllComplete}
                setHeader={setHeader}
                setSubHeader={setSubHeader}
                onClose={onCancel}
                setShowCloseButton={setShowClose}
              />
            )}
            headerSlot={(children) => <div slot="modal-title">{children}</div>}
            steps={addCredentialsSteps}
          />
        ) : (
          <ErrorCard message={response.message ?? ""} onClose={onCancel} />
        )
      }
      showCloseButton={showClose}
    />
  );
}
