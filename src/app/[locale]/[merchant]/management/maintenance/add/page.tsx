"use server";

import {
  getMerchantActiveApplications,
  getMerchantMaintenanceMessageConfigurations,
} from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import AddMaintenanceMessagePage from "@/components/Management/Maintenance/Add/AddMaintenanceMessagePage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function AddMaintenanceMessage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const applicationConfigurationRequest = getMerchantActiveApplications(
    merchant
  );
  const configurationRequest = getMerchantMaintenanceMessageConfigurations(
    merchant
  );

  return (
    <AddMaintenanceMessagePage
      applicationsRequest={applicationConfigurationRequest}
      maintenanceMessageConfigurationRequest={configurationRequest}
    />
  );
}
