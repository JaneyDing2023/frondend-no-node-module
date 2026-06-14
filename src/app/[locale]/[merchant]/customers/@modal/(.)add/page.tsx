import { getRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerAddModal from "@/components/Customer/Add/CustomerAddModal";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function CustomerAddPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const configRequest = getRequiredPayorFieldConfigurations(merchant);

  return <CustomerAddModal configRequest={configRequest} />;
}
