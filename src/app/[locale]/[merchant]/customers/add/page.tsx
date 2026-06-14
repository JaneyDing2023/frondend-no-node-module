import { getRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerAddPage from "@/components/Customer/Add/CustomerAddPage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function CustomerAdd({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const configRequest = getRequiredPayorFieldConfigurations(merchant);

  return <CustomerAddPage configRequest={configRequest} />;
}
