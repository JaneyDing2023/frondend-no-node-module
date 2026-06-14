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
import EditApiCredentialsContent, {
  editCredentialsSteps,
} from "./EditApiCredentialsContent";

export default function EditApiCredentialsPage({
  request,
}: {
  request: Promise<UserResponse>;
}) {
  const response = use(request);
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  const basePageSearchParams = useBasePageSearchParams();
  const navigate = () =>
    push(`/${params.merchant}/management/credentials/${params.id}/details`);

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
        <EditApiCredentialsContent
          credentials={{
            ...response.user,
            assignedMerchantIds: response.user.assignedMerchants.map((m) =>
              m.merchantId.toString()
            ),
          }}
          onCancel={navigate}
          step={step}
          setStep={setStep}
          setAllComplete={setAllComplete}
          setHeader={setHeader}
          setSubHeader={setSubHeader}
          onClose={() =>
            push(
              `/${params.merchant}/management/credentials?${basePageSearchParams.toString()}`
            )
          }
        />
      )}
      headerSlot={(children) => (
        <VegaBox margin={{ bottom: "size-24" }}>{children}</VegaBox>
      )}
      steps={editCredentialsSteps}
    />
  );
}
