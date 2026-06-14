import { getCustomerAccount } from "@/app/api/CustomerAccountActions";
import { getMerchantAccountConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerAccountEdit from "@/components/Customer/Account/Edit/CustomerAccountEdit";
import { CustomerAccountRoute } from "@/types/routes/CustomerAccountRoute";

export default async function EditCustomerAccountPage({
  params,
}: {
  params: Promise<CustomerAccountRoute>;
}) {
  const resolvedParams = await params;
  const configurationRequest = getMerchantAccountConfigurations(
    resolvedParams.merchant
  );
  const customerAccountRequest = getCustomerAccount(
    resolvedParams.merchant,
    resolvedParams.id,
    resolvedParams.accountId
  );

  return (
    <CustomerAccountEdit
      configurationRequest={configurationRequest}
      customerAccountRequest={customerAccountRequest}
    />
  );
}
