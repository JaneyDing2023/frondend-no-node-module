"use client";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use } from "react";
import UnlockUserContent from "./UnlockUserContent";

export default function UnlockUser({
  unlockRequest,
}: {
  unlockRequest: Promise<UserResponse>;
}) {
  const params = useParams<UserRoute>();
  const { push } = useRouter();

  const userResponse = use(unlockRequest);

  const navigate = () =>
    userResponse.isSuccessful && userResponse.user.role !== "Merchant"
      ? push(`/${params.merchant}/management/users/${params.id}/details`)
      : push(`/${params.merchant}/management/credentials/${params.id}/details`);

  return (
    <>
      {userResponse.isSuccessful ? (
        <UnlockUserContent
          user={userResponse.user}
          onCancel={navigate}
          headerSlotRender={(children) => (
            <VegaBox margin={{ bottom: "size-12" }}>{children}</VegaBox>
          )}
        />
      ) : (
        <ErrorCard message={userResponse.message} onClose={navigate} />
      )}
    </>
  );
}
