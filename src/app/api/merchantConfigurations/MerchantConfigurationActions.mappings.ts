import {
  IMerchantBillConfiguration,
  IMerchantContactConfiguration,
  IMerchantMinMaxAmountConfigurations,
  IMerchantMultiBillConfiguration,
  IMerchantPaymentPlanConfiguration,
  IMerchantRequiredPayorFieldConfiguration,
  IMerchantTransactionReversalConfigurations,
} from "@/types/configurations";
import { IMerchantMaintenanceMessageConfiguration } from "@/types/configurations/IMerchantMaintenanceMessageConfiguration";
import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import { keys, values } from "ramda";
import {
  IMerchantConfiguration,
  IMerchantPaymentConfigurationResponse,
  IPaymentAccountConfigurationResponse,
} from "./MerchantConfigurationActions.types";
import { merchantConfigurationConverterMap } from "./MerchantConfigurationConverterMap";

type ConfigurationMap<T> = {
  readonly [K in keyof T]: ConfigurationKey;
};

export class MerchantConfigurationMapper<T> {
  private map: ConfigurationMap<T>;

  constructor(map: ConfigurationMap<T>) {
    this.map = map;
  }

  getKeys() {
    return values(this.map);
  }

  apply(configs: IMerchantConfiguration[]) {
    const result = {} as Record<keyof T, unknown>;

    keys(this.map).forEach((field) => {
      const key = this.map[field];
      const fn = merchantConfigurationConverterMap[key];

      result[field] = fn(configs)(key);
    });

    return result;
  }
}

export const minMaxAmountMap: ConfigurationMap<IMerchantMinMaxAmountConfigurations> =
  {
    maxPaymentAmount: ConfigurationKey.MaxPaymentAmount,
    minPaymentAmount: ConfigurationKey.MinCardPaymentAmount,
  } as const;

export const requiredPayorFieldsMap: ConfigurationMap<IMerchantRequiredPayorFieldConfiguration> =
  {
    firstNameIsRequired: ConfigurationKey.FirstNameIsRequired,
    middleNameIsRequired: ConfigurationKey.MiddleNameIsRequired,
    lastNameIsRequired: ConfigurationKey.LastNameIsRequired,
    addressIsRequired: ConfigurationKey.AddressIsRequired,
    cityIsRequired: ConfigurationKey.CityIsRequired,
    stateIsRequired: ConfigurationKey.StateIsRequired,
    zipIsRequired: ConfigurationKey.ZipIsRequired,
    phoneNumberIsRequired: ConfigurationKey.PhoneNumberIsRequired,
    mobilePhoneNumberIsRequired: ConfigurationKey.MobilePhoneNumberIsRequired,
    emailIsRequired: ConfigurationKey.EmailIsRequired,
    businessNameIsRequired: ConfigurationKey.BusinessNameIsRequired,
    businessNameIsVisible: ConfigurationKey.BusinessNameIsVisible,
  } as const;

export const paymentConfigurationMap: ConfigurationMap<IMerchantPaymentConfigurationResponse> =
  {
    futureDatedPaymentLabel: ConfigurationKey.FutureDatedPaymentLabel,
    futureDatedPaymentsAllowed: ConfigurationKey.FutureDatedPaymentsAllowed,
    chargeConvenienceFee: ConfigurationKey.ChargeConvenienceFee,
    convenienceFeeLabel: ConfigurationKey.ConvenienceFeeLabel,
    onlyAllowChecking: ConfigurationKey.OnlyAllowChecking,
    americanExpressIsAccepted: ConfigurationKey.AmericanExpressIsAccepted,
    discoverIsAccepted: ConfigurationKey.DiscoverIsAccepted,
    masterCardIsAccepted: ConfigurationKey.MasterCardIsAccepted,
    visaIsAccepted: ConfigurationKey.VisaIsAccepted,
    achIsAccepted: ConfigurationKey.ACHIsAccepted,
    allowACHInVT: ConfigurationKey.AllowACHInVT,
    visaDebitIsAccepted: ConfigurationKey.VisaDebitIsAccepted,
    mastercardDebitIsAccepted: ConfigurationKey.MastercardDebitIsAccepted,
    discoverDebitIsAccepted: ConfigurationKey.DiscoverDebitIsAccepted,
    amexDebitIsAccepted: ConfigurationKey.AmexDebitIsAccepted,
    defaultPaymentOption: ConfigurationKey.DefaultPaymentOption,
    firstNameIsRequired: ConfigurationKey.FirstNameIsRequired,
    middleNameIsRequired: ConfigurationKey.MiddleNameIsRequired,
    lastNameIsRequired: ConfigurationKey.LastNameIsRequired,
    addressIsRequired: ConfigurationKey.AddressIsRequired,
    cityIsRequired: ConfigurationKey.CityIsRequired,
    stateIsRequired: ConfigurationKey.StateIsRequired,
    zipIsRequired: ConfigurationKey.ZipIsRequired,
    phoneNumberIsRequired: ConfigurationKey.PhoneNumberIsRequired,
    emailIsRequired: ConfigurationKey.EmailIsRequired,
    minCreditPaymentAmount: ConfigurationKey.MinCreditPaymentAmount,
    maxCreditPaymentAmount: ConfigurationKey.MaxCreditPaymentAmount,
    minACHPaymentAmount: ConfigurationKey.MinACHPaymentAmount,
    maxACHPaymentAmount: ConfigurationKey.MaxACHPaymentAmount,
    futureDatedPaymentsNumberOfDaysIntoFutureAllowed:
      ConfigurationKey.FutureDatedPaymentsNumberOfDaysIntoFutureAllowed,
    tokenizationIsAllowed: ConfigurationKey.TokenizationIsAllowed,
    mobilePhoneNumberIsRequired: ConfigurationKey.MobilePhoneNumberIsRequired,
    isAcceptingBlindPayments: ConfigurationKey.IsAcceptingBlindPayments,
    multipleBillPaymentsAllowed: ConfigurationKey.MultipleBillPaymentsAllowed,
    l2DataEnabled: ConfigurationKey.L2DataEnabled,
    maxPaymentAmount: ConfigurationKey.MaxPaymentAmount,
    minCardPaymentAmount: ConfigurationKey.MinCardPaymentAmount,
    allowManualCardEntry: ConfigurationKey.AllowManualCardEntry,
  } as const;

export const paymentAccountMap: ConfigurationMap<IPaymentAccountConfigurationResponse> =
  {
    onlyAllowChecking: ConfigurationKey.OnlyAllowChecking,
    americanExpressIsAccepted: ConfigurationKey.AmericanExpressIsAccepted,
    discoverIsAccepted: ConfigurationKey.DiscoverIsAccepted,
    masterCardIsAccepted: ConfigurationKey.MasterCardIsAccepted,
    visaIsAccepted: ConfigurationKey.VisaIsAccepted,
    achIsAccepted: ConfigurationKey.ACHIsAccepted,
    allowACHInVT: ConfigurationKey.AllowACHInVT,
    defaultPaymentOption: ConfigurationKey.DefaultPaymentOption,
    firstNameIsRequired: ConfigurationKey.FirstNameIsRequired,
    middleNameIsRequired: ConfigurationKey.MiddleNameIsRequired,
    lastNameIsRequired: ConfigurationKey.LastNameIsRequired,
    addressIsRequired: ConfigurationKey.AddressIsRequired,
    cityIsRequired: ConfigurationKey.CityIsRequired,
    stateIsRequired: ConfigurationKey.StateIsRequired,
    zipIsRequired: ConfigurationKey.ZipIsRequired,
    phoneNumberIsRequired: ConfigurationKey.PhoneNumberIsRequired,
    emailIsRequired: ConfigurationKey.EmailIsRequired,
    tokenizationIsAllowed: ConfigurationKey.TokenizationIsAllowed,
    mobilePhoneNumberIsRequired: ConfigurationKey.MobilePhoneNumberIsRequired,
    allowManualCardEntry: ConfigurationKey.AllowManualCardEntry,
  } as const;

export const contactConfigurationMap: ConfigurationMap<IMerchantContactConfiguration> =
  {
    fromEmailAddress: ConfigurationKey.FromEmailAddress,
  } as const;

export const multiBillConfigurationMap: ConfigurationMap<IMerchantMultiBillConfiguration> =
  {
    futureDatedPaymentsAllowed: ConfigurationKey.FutureDatedPaymentsAllowed,
    isAcceptingBlindPayments: ConfigurationKey.IsAcceptingBlindPayments,
    multipleBillPaymentsAllowed: ConfigurationKey.MultipleBillPaymentsAllowed,
  } as const;

export const billConfigurationMap: ConfigurationMap<IMerchantBillConfiguration> =
  {
    allowBillAmountToBeEdited: ConfigurationKey.AllowBillAmountToBeEdited,
    allowBillOverpayment: ConfigurationKey.AllowBillOverpayment,
    isAcceptingBlindPayments: ConfigurationKey.IsAcceptingBlindPayments,
    localTimeZone: ConfigurationKey.LocalTimeZone,
    maxPaymentAmount: ConfigurationKey.MaxPaymentAmount,
    minPaymentAmount: ConfigurationKey.MinCardPaymentAmount,
    multipleBillPaymentsAllowed: ConfigurationKey.MultipleBillPaymentsAllowed,
    l2DataEnabled: ConfigurationKey.L2DataEnabled,
  } as const;

export const scheduledPaymentsConfigurationMap: ConfigurationMap<IMerchantPaymentPlanConfiguration> =
  {
    allowExpandedPaymentScheduling:
      ConfigurationKey.AllowExpandedPaymentScheduling,
    allowPaymentPlanAuthorizationUpload:
      ConfigurationKey.AllowPaymentPlanAuthorizationUpload,
    allowPaymentPlans: ConfigurationKey.AllowPaymentPlans,
    allowRecurringPayments: ConfigurationKey.AllowRecurringPayments,
    enableManualACHEntryforPaymentPlansandRecurringPayments:
      ConfigurationKey.EnableManualACHEntryforPaymentPlansandRecurringPayments,
    enableManualCardEntryforPaymentPlansandRecurringPayments:
      ConfigurationKey.EnableManualCardEntryforPaymentPlansandRecurringPayments,
    enablePaxforPaymentPlansandRecurringPayments:
      ConfigurationKey.EnablePaxforPaymentPlansandRecurringPayments,
    paymentPlanContractTemplateID:
      ConfigurationKey.MerchantPaymentPlanContractTemplateID,
    recurringPaymentContractTemplateID:
      ConfigurationKey.MerchantRecurringPaymentContractTemplateID,
  } as const;

export const transactionReversalConfigurationMap: ConfigurationMap<IMerchantTransactionReversalConfigurations> =
  {
    allowDynamicFeeRefunds: ConfigurationKey.AllowDynamicFeeRefunds,
    chargeConvenienceFee: ConfigurationKey.ChargeConvenienceFee,
  } as const;

export const receiptConfigurationMap: ConfigurationMap<{
  receiptText: string;
}> = {
  receiptText: ConfigurationKey.ReceiptText,
} as const;

export const maintenanceMessageConfigurationMap: ConfigurationMap<IMerchantMaintenanceMessageConfiguration> =
  {
    allowSpanishInWebApplications:
      ConfigurationKey.AllowSpanishInWebApplications,
    allowChineseInWebApplications:
      ConfigurationKey.AllowChineseInWebApplications,
    allowVietnameseInWebApplications:
      ConfigurationKey.AllowVietnameseInWebApplications,
    allowArmenianInWebApplications:
      ConfigurationKey.AllowArmenianInWebApplications,
    allowKoreanInWebApplications: ConfigurationKey.AllowKoreanInWebApplications,
    localTimeZone: ConfigurationKey.LocalTimeZone,
  } as const;
