"use client";

import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import UserAddContent, { addUserSteps } from "./UserAddContent";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { use } from "react";

export default function UserAddPage({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userResponse = use(userRequest);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<UserRoute>();
  const navigate = () =>
    push(
      `/${params.merchant}/management/users?${basePageSearchParams.toString()}`
    );

  const userGroupId = userResponse.isSuccessful
    ? userResponse.user.userGroupId
    : 0;

  return (
    <ProgressTracker
      contentSlot={(
        step: number,
        setStep: SetStepDispatcher,
        setAllComplete: VoidFunction,
        setHeader: SetHeaderDispatcher,
        setSubHeader: SetSubHeaderDispatcher
      ) => (
        <UserAddContent
          userGroupId={userGroupId}
          onCancel={navigate}
          step={step}
          setStep={setStep}
          setAllComplete={setAllComplete}
          setHeader={setHeader}
          setSubHeader={setSubHeader}
          onClose={navigate}
        />
      )}
      headerSlot={(children) => (
        <VegaBox margin={{ bottom: "size-24" }}>{children}</VegaBox>
      )}
      steps={addUserSteps}
    />
  );
}
