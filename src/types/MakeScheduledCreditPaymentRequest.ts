import {
  CreditPayment,
  MakeCreditPaymentRequest,
} from "./MakeCreditPaymentRequest";

export interface MakeScheduledCreditPaymentRequest
  extends MakeCreditPaymentRequest {
  futurePaymentDate?: string;
  account: CreditPayment;
}
