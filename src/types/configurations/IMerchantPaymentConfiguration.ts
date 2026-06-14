import { PaymentOption } from "../enums/PaymentOption";
import { IMerchantAccountHolderConfiguration } from "./IMerchantAccountHolderConfiguration";
import { IMerchantMultiBillConfiguration } from "./IMerchantMultiBillConfiguration";

export interface IMerchantPaymentConfiguration
  extends IMerchantAccountHolderConfiguration,
    IMerchantMultiBillConfiguration {
  allowAch: boolean;
  allowCredit: boolean;
  allowDebit: boolean;
  allowManualCardEntry: boolean;
  americanExpressIsAccepted: boolean;
  chargeConvenienceFee: boolean;
  convenienceFeeLabel: string;
  defaultPaymentOption: PaymentOption;
  discoverIsAccepted: boolean;
  futureDatedPaymentLabel: string;
  futureDatedPaymentsAllowed: boolean;
  futureDatedPaymentsNumberOfDaysIntoFutureAllowed: number;
  masterCardIsAccepted: boolean;
  maxACHPaymentAmount: number;
  maxCreditPaymentAmount: number;
  minACHPaymentAmount: number;
  minCreditPaymentAmount: number;
  onlyAllowChecking: boolean;
  tokenizationIsAllowed: boolean;
  visaIsAccepted: boolean;
  l2DataEnabled: boolean;
}
