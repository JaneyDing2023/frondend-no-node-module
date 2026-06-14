import { getCustomer } from "@/app/api/CustomerActions";
import { getMerchantAccountConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerAccountCardSwipe from "@/components/Customer/Account/AddCardSwipe/CustomerAccountCardSwipe";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function AddCustomerAccountSwipePage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant, id } = await params;
  const customerRequest = getCustomer(merchant, id);
  const configurationRequest = getMerchantAccountConfigurations(
    merchant
  );

  return (
    <CustomerAccountCardSwipe
      configurationRequest={configurationRequest}
      customerRequest={customerRequest}
    />
  );
}
