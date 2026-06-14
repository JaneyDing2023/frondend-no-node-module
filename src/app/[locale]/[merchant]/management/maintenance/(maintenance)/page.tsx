import { getMerchantMaintenanceMessages } from "@/app/api/maintenanceMessages/MaintenanceMessageActions";
import MaintenanceMessagesPage from "@/components/Management/Maintenance/MaintenanceMessagesPage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function MaintenanceMessageRoute({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const request = getMerchantMaintenanceMessages(merchant);
  return <MaintenanceMessagesPage request={request} />;
}
