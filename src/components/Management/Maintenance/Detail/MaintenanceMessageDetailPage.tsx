"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { MaintenanceMessageDetailResult } from "@/types/maintenanceMessages/MaintenanceMessageDetailResult";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import MaintenanceMessageDetailContent from "./MaintenanceMessageDetailContent";

export default function MaintenanceMessageDetailPage({
  request,
}: {
  request: Promise<MaintenanceMessageDetailResult>;
}) {
  const response = use(request);
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  if (response.isSuccessful) {
    return <MaintenanceMessageDetailContent detail={response.detail} />;
  } else {
    return (
      <ErrorCard
        message={
          response.message ??
          "Unknown error occured while loading message details."
        }
        onClose={() => push(`/${params.merchant}/management/maintenance`)}
      />
    );
  }
}
