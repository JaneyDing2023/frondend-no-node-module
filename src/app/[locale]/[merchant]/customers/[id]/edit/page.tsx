import { getCustomer } from "@/app/api/CustomerActions";
import { getRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerEditPage from "@/components/Customer/Edit/CustomerEditPage";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function CustomerEdit({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant, id } = await params;

  const request = getCustomer(merchant, id);
  const configRequest = getRequiredPayorFieldConfigurations(merchant);

  return <CustomerEditPage request={request} configRequest={configRequest} />;
}
