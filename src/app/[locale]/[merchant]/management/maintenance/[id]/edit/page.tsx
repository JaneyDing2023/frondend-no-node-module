"use server";
import { getMerchantMaintenanceMessageById } from "@/app/api/maintenanceMessages/MaintenanceMessageActions";
import {
  getMerchantActiveApplications,
  getMerchantMaintenanceMessageConfigurations,
} from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import EditMaintenanceMessagePage from "@/components/Management/Maintenance/Edit/EditMaintenanceMessagePage";
import MaintenanceMessageRoute from "@/types/routes/MaintenanceMessageRoute";

export default async function EditMaintenanceMessage({
  params,
}: {
  params: Promise<MaintenanceMessageRoute>;
}) {
  const { merchant, id } = await params;
  const applicationConfigurationRequest =
    getMerchantActiveApplications(merchant);
  const configurationRequest =
    getMerchantMaintenanceMessageConfigurations(merchant);
  const messageRequest = getMerchantMaintenanceMessageById(merchant, id);

  return (
    <EditMaintenanceMessagePage
      applicationsRequest={applicationConfigurationRequest}
      maintenanceMessageConfigurationRequest={configurationRequest}
      messageDetailRequest={messageRequest}
    />
  );
}
