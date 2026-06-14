"use client";

import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { useParams } from "next/navigation";
import { use, useState } from "react";
import ReactivateApiCredentialsContent from "./ReactivateApiCredentialsContent";
import { UserResponse } from "@/types/User.types";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { filter, isNotEmpty, join } from "ramda";

export default function ReactivateApiCredentialsModal({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userResponse = use(userRequest);
  const [showClose, setShowClose] = useState(true);
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  const basePageSearchParams = useBasePageSearchParams();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(`/${params.merchant}/management/credentials/${params.id}/details`);
      }}
      contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) =>
        userResponse.isSuccessful ? (
          <ReactivateApiCredentialsContent
            user={userResponse.user}
            onCancel={onCancel}
            onDone={() => {
              onFinish();
              push(
                `/${params.merchant}/management/credentials?${basePageSearchParams.toString()}`
              );
            }}
            setShowCloseButton={setShowClose}
          />
        ) : (
          <ErrorCard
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
      showCloseButton={showClose}
    />
  );
}
