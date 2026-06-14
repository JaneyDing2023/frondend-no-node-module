import { getPaymentPlanEligibleBillTypes } from "@/app/api/BillTypeActions";
import { getMerchantPaymentPlanConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { getUserGroup } from "@/app/api/UserGroupActions";
import FormSelectPage from "@/components/Management/Forms/FormSelectPage";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function FormsPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const configRequest = getMerchantPaymentPlanConfiguration(merchant);
  const billTypeRequest = getPaymentPlanEligibleBillTypes(merchant);
  const userGroupRequest = getUserGroup(profile?.userGroupId ?? 0);

  return (
    <FormSelectPage
      configRequest={configRequest}
      billTypeRequest={billTypeRequest}
      userGroupRequest={userGroupRequest}
    />
  );
}
