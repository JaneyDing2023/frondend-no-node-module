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
import { UserResponse } from "@/types/User.types";
import UserRoute from "@/types/routes/UserRoute";
import { useParams } from "next/navigation";
import { filter, isNotEmpty, join } from "ramda";
import { use, useState } from "react";
import UserEditContent, { editUserSteps } from "./UserEditContent";

export default function UserEditModal({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userResponse = use(userRequest);
  const [showClose, setShowClose] = useState(true);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<UserRoute>();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(`/${params.merchant}/management/users/${params.id}/details`);
      }}
      showCloseButton={showClose}
      contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) =>
        userResponse.isSuccessful ? (
          <ProgressTracker
            contentSlot={(
              step: number,
              setStep: SetStepDispatcher,
              setAllStepsComplete: VoidFunction,
              setHeader: SetHeaderDispatcher,
              setSubHeader: SetSubHeaderDispatcher
            ) => (
              <UserEditContent
                defaultUser={{
                  ...userResponse.user,
                  assignedMerchantIds: userResponse.user.assignedMerchants.map(
                    (m) => m.merchantId.toString()
                  ),
                  password: "",
                  confirmPassword: "",
                }}
                onClose={() => {
                  push(
                    `/${params.merchant}/management/users?${basePageSearchParams.toString()}`
                  );
                }}
                onCancel={onCancel}
                onDone={() => {
                  onFinish();
                  push(
                    `/${
                      params.merchant
                    }/users?${basePageSearchParams.toString()}`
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
            steps={editUserSteps}
          />
        ) : (
          <ErrorCard
            headerSlot={
              <div slot="modal-title">
                <PageHeader
                  textPrimary="Edit User"
                  textSecondary="Edit personal information or claims"
                />
              </div>
            }
            message={join(
              ", ",
              filter(isNotEmpty, [
                !userResponse.isSuccessful ? userResponse.message : "",
              ])
            )}
            onClose={onCancel}
          />
        )
      }
    />
  );
}
