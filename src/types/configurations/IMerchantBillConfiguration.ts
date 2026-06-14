import { Timezone } from "../enums/Timezone";

export interface IMerchantBillConfiguration {
  allowBillAmountToBeEdited: boolean;
  allowBillOverpayment: boolean;
  isAcceptingBlindPayments: boolean;
  localTimeZone: Timezone;
  maxPaymentAmount: number;
  minPaymentAmount: number;
  multipleBillPaymentsAllowed: boolean;
  l2DataEnabled: boolean;
}
