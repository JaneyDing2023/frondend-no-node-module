import { BaseMakePaymentRequest } from "./BaseMakePaymentRequest";
import { IBasePayment } from "./IBasePayment";
import { AchStandardEntryClass } from "./enums/AchStandardEntryClass";

export interface AchPayment extends IBasePayment {
  accountType: string;
  routingNumber: string;
  accountNumber: string;
  confirmAccountNumber?: string;
  customerAccountName?: string;
  sendEmailOnACHReturn?: boolean;
  achStandardEntryClass?: AchStandardEntryClass;
}

export interface MakeAchPaymentRequest extends BaseMakePaymentRequest {
  account: AchPayment;
}
