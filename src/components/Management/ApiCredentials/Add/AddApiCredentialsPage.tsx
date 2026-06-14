"use client";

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
import { use } from "react";
import AddApiCredentialsContent, {
  addCredentialsSteps,
} from "./AddApiCredentialsContent";

export default function AddApiCredentialsPage({
  request,
}: {
  request: Promise<UserResponse>;
}) {
  const response = use(request);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<UserRoute>();
  const navigate = () =>
    push(
      `/${params.merchant}/management/credentials?${basePageSearchParams.toString()}`
    );

  if (!response.isSuccessful) {
    return <ErrorCard message={response.message} onClose={navigate} />;
  }

  return (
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
      steps={addCredentialsSteps}
    />
  );
}
