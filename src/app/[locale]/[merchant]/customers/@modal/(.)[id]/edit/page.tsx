import { getCustomer } from "@/app/api/CustomerActions";
import { getRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerEditModal from "@/components/Customer/Edit/CustomerEditModal";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant, id } = await params;
  const request = getCustomer(merchant, id);
  const configRequest = getRequiredPayorFieldConfigurations(merchant);

  return <CustomerEditModal request={request} configRequest={configRequest} />;
}
