export interface ILinkMerchantUserResponse {
  userIdentity?: number;
  returnMessages?: { messageText: string; messageType: string }[];
  hasMessage?: boolean;
  isSuccessful: boolean;
  statusCode?: string;
  application?: string;
}
