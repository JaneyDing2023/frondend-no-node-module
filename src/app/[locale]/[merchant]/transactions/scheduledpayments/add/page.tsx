import { getServerAuthSession } from "@/app/[locale]/auth/configuration";
import {
  getMerchantPaymentConfigurations,
  getMerchantPaymentPlanConfiguration,
} from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { getUserGroup } from "@/app/api/UserGroupActions";
import SetupPage from "@/components/Transaction/ScheduledPayment/Add/SetupPage";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { ClaimType } from "@/types/enums/ClaimType";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { cookies } from "next/headers";

export default async function ScheduledPaymentAddPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const session = await getServerAuthSession();
  const store = await cookies();
  const profile = getEffectiveUserProfile(store, session);
  const { merchant } = await params;

  const configurationRequest = getMerchantPaymentPlanConfiguration(merchant);
  const paymentConfigurationRequest =
    getMerchantPaymentConfigurations(merchant);
  const userGroupRequest = getUserGroup(profile?.userGroupId ?? 0);

  return (
    <SetupPage
      merchant={merchant}
      merchantConfigurationRequest={configurationRequest}
      paymentConfigurationRequest={paymentConfigurationRequest}
      userGroupRequest={userGroupRequest}
      createOnly={
        !profile ? true : !profile.claims.includes(ClaimType.ViewPaymentPlans)
      }
    />
  );
}
