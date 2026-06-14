"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { useParams } from "next/navigation";
import ApiCredentialDetailContent from "./ApiCredentialContent";
import { use } from "react";

export default function ApiCredentialDetailModal({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userDetailResponse = use(userRequest);
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  const basePageSearchParams = useBasePageSearchParams();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(
          `/${params.merchant}/management/credentials?${basePageSearchParams.toString()}`
        );
      }}
      contentSlot={(onCancel: VoidFunction) =>
        userDetailResponse.isSuccessful ? (
          <ApiCredentialDetailContent
            user={{
              ...userDetailResponse.user,
              assignedMerchantNames:
                userDetailResponse.user.assignedMerchants.map((m) => m.name),
            }}
            headerSlotRender={(children) => (
              <div slot="modal-title">{children}</div>
            )}
            onClose={onCancel}
          />
        ) : (
          <ErrorCard
            message={
              userDetailResponse.message ??
              "There was an unknown error getting the api credential information."
            }
            onClose={onCancel}
          />
        )
      }
    />
  );
}
