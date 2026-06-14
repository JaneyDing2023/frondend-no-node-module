import { getServerAuthSession } from "@/app/[locale]/auth/configuration";
import { getCustomerAccounts } from "@/app/api/CustomerAccountActions";
import { getCustomer } from "@/app/api/CustomerActions";
import { getMerchantPaymentConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { getUserGroupConfiguration } from "@/app/api/MiddlewareActions";
import CustomerAccountsModal from "@/components/Customer/Account/List/CustomerAccountsModal";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { cookies } from "next/headers";

export default async function CustomerAccountPage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant, id } = await params;
  const session = await getServerAuthSession();
  const store = await cookies();
  const profile = getEffectiveUserProfile(store, session);

  const customerRequest = getCustomer(merchant, id);
  const customerAccountsRequest = getCustomerAccounts(merchant, id);
  const paymentConfigurationRequest =
    getMerchantPaymentConfigurations(merchant);
  const userGroupRequest = getUserGroupConfiguration(profile?.userGroupId ?? 0);

  return (
    <CustomerAccountsModal
      customerRequest={customerRequest}
      customerAccountRequest={customerAccountsRequest}
      configurationRequest={paymentConfigurationRequest}
      userGroupRequest={userGroupRequest}
    />
  );
}
