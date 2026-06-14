import {
  MakeSavedAccountPaymentRequest,
  SavedAccountPayment,
} from "@/types/MakeSavedAccountPaymentRequest";

export interface MakeScheduledSavedAccountPaymentRequest
  extends MakeSavedAccountPaymentRequest {
  futurePaymentDate: string;
  account: SavedAccountPayment;
}
