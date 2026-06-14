import { BaseMakePaymentRequest } from "./BaseMakePaymentRequest";
import { IBasePayment } from "./IBasePayment";

export interface CreditPayment extends IBasePayment {
  cardNumber: string;
  expirationMonth: number;
  expirationYear: number;
  cvc: string;
  isCardPresent: boolean;
}

export interface MakeCreditPaymentRequest extends BaseMakePaymentRequest {
  account: CreditPayment;
}
