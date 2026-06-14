import { IBasePayment } from "@/types/IBasePayment";
import { BaseMakePaymentRequest } from "@/types/BaseMakePaymentRequest";

export interface SavedAccountPayment extends IBasePayment {
  customerAccountName: string;
  sendEmailOnAchReturn: boolean;
}

export interface MakeSavedAccountPaymentRequest extends BaseMakePaymentRequest {
  account: SavedAccountPayment;
}
