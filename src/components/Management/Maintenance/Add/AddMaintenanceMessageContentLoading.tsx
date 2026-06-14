"use client";

import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import MaintenanceMessageEntryContentLoading from "../Shared/MaintenanceMessageEntryContentLoading";

export default function AddMaintenanceMessageContentLoading() {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  return (
    <MaintenanceMessageEntryContentLoading
      header={
        <PageHeaderWithBackButton
          textPrimary="New Maintenance Message"
          textSecondary="Enter fields to set up a new maintenance message."
          onClick={() => {
            push(`/${params.merchant}/management/maintenance`);
          }}
        />
      }
    />
  );
}
