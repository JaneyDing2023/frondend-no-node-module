"use client";

import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useRouter } from "@/i18n/navigation";
import UserAddContent, { addUserSteps } from "./UserAddContent";
import { use, useState } from "react";
import { UserResponse } from "@/types/User.types";

export default function UserAddModal({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userResponse = use(userRequest);
  const [showCloseButton, setShowCloseButton] = useState(true);
  const { back } = useRouter();

  const userGroupId = userResponse.isSuccessful
    ? userResponse.user.userGroupId
    : 0;

  return (
    <VegaModalWrapper
      showCloseButton={showCloseButton}
      onClose={back}
      contentSlot={(onCancel: VoidFunction) => (
        <ProgressTracker
          contentSlot={(
            step: number,
            setStep: SetStepDispatcher,
            setAllStepsComplete: VoidFunction,
            setHeader: SetHeaderDispatcher,
            setSubHeader: SetSubHeaderDispatcher
          ) => (
            <UserAddContent
              userGroupId={userGroupId}
              onCancel={onCancel}
              step={step}
              setStep={setStep}
              setAllComplete={setAllStepsComplete}
              setHeader={setHeader}
              setSubHeader={setSubHeader}
              onClose={onCancel}
              setShowCloseButton={setShowCloseButton}
            />
          )}
          headerSlot={(children) => <div slot="modal-title">{children}</div>}
          steps={addUserSteps}
        />
      )}
    />
  );
}
