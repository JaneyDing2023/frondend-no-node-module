import { IPayor } from "./IPayor";
import { PaymentMethod } from "./enums/PaymentMethod";

export interface IBasePayment extends IPayor {
  convenienceFee: number;
  nameOnAccount: string;
  paymentMethod: PaymentMethod;
  saveAccountInMyAccountWallet?: boolean;
}
