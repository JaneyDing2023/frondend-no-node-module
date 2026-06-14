"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { MaintenanceMessagesResult } from "@/types/maintenanceMessages";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import MaintenanceMessagesContent from "./MaintenanceMessagesContent";

export default function MaintenanceMessagesPage({
  request,
}: {
  request: Promise<MaintenanceMessagesResult>;
}) {
  const response = use(request);
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  if (response.isSuccessful) {
    return <MaintenanceMessagesContent messages={response.messages} />;
  } else {
    return (
      <ErrorCard
        message={
          response.message ??
          "Unknown error occurred while fetching maintenance messages."
        }
        onClose={() => push(`/${params.merchant}/management`)}
      />
    );
  }
}
