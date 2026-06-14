import { IBillTypePaymentsDisabledMessage } from "./IMerchantBillTypeVersionLanguageBase";

/**
 * Represents the payments disabled state of a bill type along with associated messages for different languages.
 */

export type BillTypePaymentsDisabledMessagesResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        billTypeId: number;
        billTypeName: string;
        paymentsDisabled: boolean;
        paymentsDisabledMessages: IBillTypePaymentsDisabledMessage[];
      }
    : { isSuccessful: TSuccess; message: string };
