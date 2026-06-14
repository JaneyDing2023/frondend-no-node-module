import { AccountType } from "./enums/AccountType";
import { AchStandardEntryClass } from "./enums/AchStandardEntryClass";

export interface ICreditTokenizationRequest {
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  postal: string;
  method: "credit";
}

export interface IAchTokenizationRequest {
  routingNumber: string;
  accountNumber: string;
  accountType: Omit<AccountType, AccountType.Credit>;
  firstName: string;
  lastName: string;
  nameOnAccount: string;
  method: "checking";
  achStandardEntryClass: AchStandardEntryClass;
}

export type TokenizationRequest =
  | ICreditTokenizationRequest
  | IAchTokenizationRequest;
