import {
  adminRoles,
  billUploadRoles,
  manageBillsClaims,
  manageFormsClaims,
} from "@/app/[locale]/auth/RouteAuthorization";
import CustomerDashboard from "@/components/Dashboards/CustomerDashboard";
import ManagementDashboard from "@/components/Dashboards/ManagementDashboard";
import TransactionDashboard from "@/components/Dashboards/TransactionDashboard";
import QuickActions from "@/components/QuickActions/QuickActions";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { ClaimType } from "@/types/enums/ClaimType";
import { Role } from "@/types/enums/Role";
import { IProfile } from "@/types/IProfile";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function Home({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const { session, store } = await getApiAuthorizationDetails();
  const userId = store.has("ImpersonatedUserId")
    ? store.get("ImpersonatedUserId")?.value
    : (session?.user.userId.toString() ?? "0");

  const profile = session?.user.profiles?.find(
    (p: IProfile) => p.userId.toString() === userId
  );

  const hasManagementActions =
    profile?.claims.some(
      (c: ClaimType) =>
        manageBillsClaims.some((m) => m === c) ||
        manageFormsClaims.some((m) => m === c)
    ) ||
    billUploadRoles.includes(profile?.role ?? Role.None) ||
    adminRoles.includes(profile?.role ?? Role.None);

  return (
    <QuickActions>
      <TransactionDashboard merchant={merchant} />
      {hasManagementActions ? (
        <ManagementDashboard merchant={merchant} />
      ) : null}
      <CustomerDashboard merchant={merchant} />
    </QuickActions>
  );
}
