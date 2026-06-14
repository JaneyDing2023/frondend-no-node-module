import { AchPayment, MakeAchPaymentRequest } from "./MakeAchPaymentRequest";

export interface MakeScheduledAchPaymentRequest extends MakeAchPaymentRequest {
  futurePaymentDate?: string;
  account: AchPayment;
}
