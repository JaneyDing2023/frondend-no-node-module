"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { useParams } from "next/navigation";
import { use, useState } from "react";
import UnlockUserContent from "./UnlockUserContent";
export default function UnlockUserModal({
  unlockRequest,
}: {
  unlockRequest: Promise<UserResponse>;
}) {
  const [showCloseButton, setShowCloseButton] = useState(true);
  const params = useParams<UserRoute>();
  const { push } = useRouter();

  const userResponse = use(unlockRequest);

  const navigate = () =>
    userResponse.isSuccessful && userResponse.user.role !== "Merchant"
      ? push(`/${params.merchant}/management/users/${params.id}/details`)
      : push(`/${params.merchant}/management/credentials/${params.id}/details`);

  return (
    <VegaModalWrapper
      showCloseButton={showCloseButton}
      onClose={navigate}
      contentSlot={(onCancel: VoidFunction) => {
        return userResponse.isSuccessful ? (
          <UnlockUserContent
            setShowCloseButton={setShowCloseButton}
            user={userResponse.user}
            onCancel={onCancel}
            headerSlotRender={(children) => (
              <div slot="modal-title">{children}</div>
            )}
          />
        ) : (
          <ErrorCard
            message={userResponse.message ?? "Error Occured"}
            onClose={onCancel}
          />
        );
      }}
    />
  );
}
