import { getMerchantMaintenanceMessageById } from "@/app/api/maintenanceMessages/MaintenanceMessageActions";
import MaintenanceMessageDetailPage from "@/components/Management/Maintenance/Detail/MaintenanceMessageDetailPage";
import MaintenanceMessageRoute from "@/types/routes/MaintenanceMessageRoute";

export default async function MaintenanceMessageDetailsRoute({
  params,
}: {
  params: Promise<MaintenanceMessageRoute>;
}) {
  const { merchant, id } = await params;
  const messageRequest = getMerchantMaintenanceMessageById(
    merchant,
    id
  );
  return <MaintenanceMessageDetailPage request={messageRequest} />;
}
