import { IMerchantAccountHolderConfiguration } from "./IMerchantAccountHolderConfiguration";

export interface IMerchantAccountConfiguration
  extends IMerchantAccountHolderConfiguration {
  tokenizationIsAllowed: boolean;
  allowAch: boolean;
  allowManualCardEntry: boolean;
  americanExpressIsAccepted: boolean;
  discoverIsAccepted: boolean;
  masterCardIsAccepted: boolean;
  visaIsAccepted: boolean;
  onlyAllowChecking: boolean;
  defaultPaymentOption: "Credit" | "ACH";
}
