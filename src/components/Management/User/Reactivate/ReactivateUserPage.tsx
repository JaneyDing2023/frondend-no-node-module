"use client";

import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import ReactivateUserContent from "./ReactivateUserContent";
import UserRoute from "@/types/routes/UserRoute";
import { UserResponse } from "@/types/User.types";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { filter, isNotEmpty, join } from "ramda";
import { use } from "react";

export default function ReactivateUserPage({
  userRequest,
}: {
  userRequest: Promise<UserResponse>;
}) {
  const userResponse = use(userRequest);
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  const basePageSearchParams = useBasePageSearchParams();

  return userResponse.isSuccessful ? (
    <ReactivateUserContent
      user={userResponse.user}
      onCancel={() => {
        push(`/${params.merchant}/management/users/${params.id}/details`);
      }}
      onDone={() => {
        push(
          `/${params.merchant}/management/users?${basePageSearchParams.toString()}`
        );
      }}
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
        push(`/${params.merchant}/management/users/${params.id}/details`);
      }}
    />
  );
}
