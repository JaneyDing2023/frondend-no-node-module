import { IBaseResponse } from "./IBaseResponse";
import { PaymentMethod } from "./enums/PaymentMethod";

export interface ICreditTokenAccount {
  accountNumber?: string;
  expirationMonth: number;
  expirationYear: number;
  isDefault: boolean;
  token: string;
}

export interface IAchTokenAccount {
  token: string;
  isDefault: boolean;
}

export interface ICreateCustomerAccountResponse extends IBaseResponse {
  accountNumber?: string;
  nickname?: string;
  paymentMethod?: PaymentMethod;
}
