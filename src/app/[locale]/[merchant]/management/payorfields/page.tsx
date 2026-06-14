import { getRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import PayorFieldsPage from "@/components/Management/PayorFields/PayorFieldsPage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function FormsPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const configRequest = getRequiredPayorFieldConfigurations(merchant);

  return <PayorFieldsPage configRequest={configRequest} />;
}
