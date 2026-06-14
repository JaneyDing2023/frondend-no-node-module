import { IBaseResponse } from "./IBaseResponse";

export interface ScheduledPaymentResponse extends IBaseResponse {
  accountSaved?: boolean;
  accountSavedMessage?: string;
  futureDatedPaymentID?: number;
}
