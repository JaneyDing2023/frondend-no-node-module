import { getCustomerAccount } from "@/app/api/CustomerAccountActions";
import { getMerchantAccountConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CustomerAccountEditModal from "@/components/Customer/Account/Edit/CustomerAccountEditModal";
import { CustomerAccountRoute } from "@/types/routes/CustomerAccountRoute";

export default async function EditCustomerAccountPageModal({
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
    <CustomerAccountEditModal
      configurationRequest={configurationRequest}
      customerAccountRequest={customerAccountRequest}
    />
  );
}
