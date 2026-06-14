"use client";

import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import MaintenanceMessageRoute from "@/types/routes/MaintenanceMessageRoute";
import { useParams } from "next/navigation";
import MaintenanceMessageEntryContentLoading from "../Shared/MaintenanceMessageEntryContentLoading";

export default function EditMaintenanceMessageContentLoading() {
  const { push } = useRouter();
  const params = useParams<MaintenanceMessageRoute>();
  return (
    <MaintenanceMessageEntryContentLoading
      header={
        <PageHeaderWithBackButton
          textPrimary="Edit Maintenance Message"
          textSecondary="Enter fields to update the maintenance message."
          onClick={() => {
            push(
              `/${params.merchant}/management/maintenance/${params.id}/details`
            );
          }}
        />
      }
    />
  );
}
