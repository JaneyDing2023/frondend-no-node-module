"use client";

import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { filter, isNotEmpty, join } from "ramda";
import { use } from "react";
import UserEditContent, { editUserSteps } from "./UserEditContent";

export default function UserEditPage({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userResponse = use(userRequest);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<UserRoute>();
  const navigate = () =>
    push(`/${params.merchant}/management/users/${params.id}/details`);
  const done = () =>
    push(
      `/${params.merchant}/management/users?${basePageSearchParams.toString()}`
    );

  return userResponse.isSuccessful ? (
    <ProgressTracker
      contentSlot={(
        step: number,
        setStep: SetStepDispatcher,
        setAllComplete: VoidFunction,
        setHeader: SetHeaderDispatcher,
        setSubHeader: SetSubHeaderDispatcher
      ) => (
        <UserEditContent
          defaultUser={{
            ...userResponse.user,
            assignedMerchantIds: userResponse.user.assignedMerchants.map((m) =>
              m.merchantId.toString()
            ),
            password: "",
            confirmPassword: "",
          }}
          onCancel={navigate}
          onClose={done}
          onDone={done}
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
      onClose={navigate}
    />
  );
}
