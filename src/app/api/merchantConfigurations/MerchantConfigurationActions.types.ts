import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import { TokenizationOption } from "@/types/enums/TokenizationOption";
import { IConfigurationServiceResponseBase } from "./IConfigurationServiceResponseBase";

export interface IMerchantConfiguration {
  key: keyof typeof ConfigurationKey;
  value: string;
}

export interface ConfigurationServiceMerchantConfigurationResponse
  extends IConfigurationServiceResponseBase {
  merchantConfigValues: IMerchantConfiguration[];
  friendlyName: string;
}

export type IMerchantPaymentConfigurationResponse = Omit<
  IMerchantPaymentConfiguration,
  "allowAch" | "allowCredit" | "allowDebit"
> & {
  allowManualCardEntry: boolean;
  achIsAccepted: boolean;
  allowACHInVT: boolean;
  visaDebitIsAccepted: boolean;
  mastercardDebitIsAccepted: boolean;
  discoverDebitIsAccepted: boolean;
  amexDebitIsAccepted: boolean;
  maxPaymentAmount: number;
  minCardPaymentAmount: number;
};

export type IPaymentAccountConfigurationResponse = Omit<
  IMerchantPaymentConfigurationResponse,
  | "amexDebitIsAccepted"
  | "chargeConvenienceFee"
  | "convenienceFeeLabel"
  | "defaultPaymentOption"
  | "discoverDebitIsAccepted"
  | "futureDatedPaymentLabel"
  | "futureDatedPaymentsAllowed"
  | "futureDatedPaymentsNumberOfDaysIntoFutureAllowed"
  | "isAcceptingBlindPayments"
  | "l2DataEnabled"
  | "mastercardDebitIsAccepted"
  | "maxCreditPaymentAmount"
  | "maxACHPaymentAmount"
  | "maxPaymentAmount"
  | "minACHPaymentAmount"
  | "minCardPaymentAmount"
  | "minCreditPaymentAmount"
  | "multipleBillPaymentsAllowed"
  | "visaDebitIsAccepted"
> & {
  allowManualCardEntry: boolean;
  defaultPaymentOption: TokenizationOption;
};
