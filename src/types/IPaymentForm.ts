import { AchStandardEntryClass } from "./enums/AchStandardEntryClass";
import { IPayor } from "./IPayor";

export interface IPaymentForm extends IPayor {
  accountNumber: string;
  accountType: string;
  nameOnAccount: string;
  confirmAccountNumber: string;
  creditCardNumber: string;
  customerAccountName: string;
  expirationDate: string;
  futurePaymentDate: Date;
  mobilePhone: string;
  routingNumber: string;
  securityCode: string;
  sendEmailOnACHReturn: boolean;
  saveAccountInMyAccountWallet: boolean;
  isCardPresent: boolean;
  achStandardEntryClass?: AchStandardEntryClass;
}
