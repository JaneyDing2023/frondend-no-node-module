"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import UserDetailContent from "./UserDetailContent";
import { use } from "react";
import { filter, isNotEmpty, join } from "ramda";

export default function UserDetail({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userResponse = use(userRequest);
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  const basePageSearchParams = useBasePageSearchParams();

  return (
    <>
      {userResponse.isSuccessful ? (
        <UserDetailContent
          user={{
            ...userResponse.user,
            assignedMerchantNames: userResponse.user.assignedMerchants.map(
              (m) => m.name
            ),
          }}
          headerSlotRender={(children) => (
            <VegaBox margin={{ bottom: "size-12" }}>{children}</VegaBox>
          )}
          onClose={() =>
            push(
              `/${params.merchant}/management/users?${basePageSearchParams.toString()}`
            )
          }
        />
      ) : (
        <ErrorCard
          message={join(
            ", ",
            filter(isNotEmpty, [
              !userResponse.isSuccessful ? userResponse.message : "",
            ])
          )}
          onClose={() => {
            push(
              `/${params.merchant}/management/users?${basePageSearchParams.toString()}`
            );
          }}
        />
      )}
    </>
  );
}
