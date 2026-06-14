import { getMerchantAccountConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerAccountAdd from "@/components/Customer/Account/Add/CustomerAccountAdd";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function AddCustomerAccountPage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const {merchant} = await params;
  const configurationRequest = getMerchantAccountConfigurations(
    merchant
  );

  return <CustomerAccountAdd configurationRequest={configurationRequest} />;
}
