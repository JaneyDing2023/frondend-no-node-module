import {
  billUploadRoles,
  manageBillsClaims,
  routeAuthorizationMap,
} from "@/app/[locale]/auth/RouteAuthorization";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { ClaimType } from "@/types/enums/ClaimType";
import { Role } from "@/types/enums/Role";
import { isEmpty } from "ramda";
import BillTypesQuickAction from "../QuickActions/Management/BillTypesQuickAction";
import BillUploadQuickAction from "../QuickActions/Management/BillUploadQuickAction";
import FormsQuickAction from "../QuickActions/Management/FormsQuickAction";
import MaintenanceEventsQuickAction from "../QuickActions/Management/MaintenanceEventsQuickAction";
import ManageBillQuickAction from "../QuickActions/Management/ManageBillsQuickAction";
import PayorFieldsQuickAction from "../QuickActions/Management/PayorFieldsQuickAction";
import ReceiptTextQuickAction from "../QuickActions/Management/ReceiptTextQuickAction";
import UserManagementQuickAction from "../QuickActions/Management/UserManagementQuickAction";
import { QuickActionsGroup } from "../QuickActions/QuickActionsGroup";
import VegaFlexWrapper from "../Wrappers/VegaFlexWrapper/VegaFlexWrapper";

export default async function ManagementDashboard({
  merchant,
}: {
  merchant: string;
}) {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);

  const checkUserAuthorizedForRoute = async (childKey: string) => {
    const authorizer = routeAuthorizationMap
      .get("management")
      ?.children.get(childKey)?.authorized;

    if (!authorizer) return false;

    return await authorizer(
      profile?.role ?? Role.None,
      profile?.claims ?? [],
      merchant,
      profile?.userGroupId ?? 0
    );
  };

  const isBillsAuthorized = await checkUserAuthorizedForRoute("bills");
  const isBillUploadAuthorized =
    await checkUserAuthorizedForRoute("billupload");
  const isBillTypesAuthorized = await checkUserAuthorizedForRoute("billtypes");
  const isFormAuthorized = await checkUserAuthorizedForRoute("forms");
  const isMaintenanceAuthorized =
    await checkUserAuthorizedForRoute("maintenance");
  const isPayorFieldsAuthorized =
    await checkUserAuthorizedForRoute("payorfields");
  const isReceiptTextAuthorized =
    await checkUserAuthorizedForRoute("receipttext");
  const isUserAuthorized = await checkUserAuthorizedForRoute("users");

  const billManagementActions = [
    isBillsAuthorized &&
    profile?.claims.some((c: ClaimType) =>
      manageBillsClaims.some((m) => m === c)
    ) ? (
      <ManageBillQuickAction key="manageBills" />
    ) : null,
    isBillUploadAuthorized &&
    billUploadRoles.includes(profile?.role ?? Role.None) ? (
      <BillUploadQuickAction key="billUpload" />
    ) : null,
    isBillTypesAuthorized ? <BillTypesQuickAction key="billTypes" /> : null,
  ].filter((x) => x);

  const userActions = [
    isUserAuthorized ? (
      <UserManagementQuickAction key="users" merchant={merchant} />
    ) : null,
    /* <ApiCredentialManagementQuickAction key="apiCredentials" merchant={merchant} /> */
  ].filter((x) => x);

  const adminActions = [
    isMaintenanceAuthorized ? (
      <MaintenanceEventsQuickAction key="maintenance" />
    ) : null,
    isPayorFieldsAuthorized ? (
      <PayorFieldsQuickAction key="payorFields" />
    ) : null,
    isReceiptTextAuthorized ? (
      <ReceiptTextQuickAction key="receiptText" />
    ) : null,
    isFormAuthorized ? <FormsQuickAction key="forms" /> : null,
  ].filter((x) => x);

  return (
    <VegaFlexWrapper direction="col" gap="size-32">
      {isEmpty(billManagementActions) ? null : (
        <QuickActionsGroup title="Bill Management">
          {billManagementActions}
        </QuickActionsGroup>
      )}
      {isEmpty(userActions) ? null : (
        <QuickActionsGroup title="Users">{userActions}</QuickActionsGroup>
      )}
      {isEmpty(adminActions) ? null : (
        <QuickActionsGroup title="Administration">
          {adminActions}
        </QuickActionsGroup>
      )}
    </VegaFlexWrapper>
  );
}
