export interface IUserGroupResponse {
  userGroupId: number;
  name: string;
  isActive: boolean;
  createdByHeartlandUserId: number | null;
  updatedByHeartlandUserId: number | null;
  redirectOnLogoutOrTimeout: boolean;
  externalRedirectUrl: string;
  allowUserAdministration: boolean;
  allowUsersToChangePassword: boolean;
  passwordChangeExternalUrl: string;
  requireMerchantSelection: boolean;
  preventVirtualTerminalAccess: boolean;
  recurringPaymentDisplayName: string;
  useNewVirtualTerminal: boolean;
  inAppUserGroupMessage: string;
  mobileCashierRolloutDate: string | null;
  credentialManagerRolloutDate: string | null;
  cashierRolloutDate: string | null;
  assignedMerchants: {
    merchantId: number;
    name: string;
  }[];
  returnMessages: {
    messageText: string;
    messageType: string;
  }[];
  hasMessage: boolean;
  isSuccess: boolean;
  statusCode: string;
  globalTransactionId: string;
  application: string;
}
