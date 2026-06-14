"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { useParams } from "next/navigation";
import UserDetailContent from "./UserDetailContent";
import { use } from "react";

export default function UserDetailModal({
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
          `/${params.merchant}/management/users?${basePageSearchParams.toString()}`
        );
      }}
      contentSlot={(onCancel: VoidFunction) =>
        userDetailResponse.isSuccessful ? (
          <UserDetailContent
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
              "There was an unknown error getting the user information."
            }
            onClose={onCancel}
          />
        )
      }
    />
  );
}
