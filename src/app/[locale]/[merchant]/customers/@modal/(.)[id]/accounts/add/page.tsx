import { getMerchantAccountConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerAccountAddModal from "@/components/Customer/Account/Add/CustomerAccountAddModal";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function AddCustomerAccountModalPage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant } = await params;

  const configurationRequest = getMerchantAccountConfigurations(
    merchant
  );

  return (
    <CustomerAccountAddModal configurationRequest={configurationRequest} />
  );
}
