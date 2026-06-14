import { AuthorizationType } from "./enums/AuthorizationTypes";
import { IBaseResponse } from "./IBaseResponse";

export interface PaymentResponse extends IBaseResponse {
  accountSaved?: boolean;
  accountSavedMessage?: string;
  transactionId?: number;
  cpcIndicator?: string;
  authorizations?: Authorization[];
}

export interface Authorization {
  gatewayReferenceId: string;
  Type: AuthorizationType;
}