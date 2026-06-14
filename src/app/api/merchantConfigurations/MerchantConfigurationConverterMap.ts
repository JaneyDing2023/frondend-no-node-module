import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import {
  booleanConfigurationConverter,
  ConverterFunction,
  numberConfigurationConverter,
  paymentOptionConfigurationConverter,
  stringConfigurationConverter,
  timezoneConfigurationConverter,
} from "./MerchantConfiguration.converters";

export const merchantConfigurationConverterMap: Record<
  ConfigurationKey,
  ConverterFunction
> = {
  [ConfigurationKey.ACHFeeDescription]: stringConfigurationConverter,
  [ConfigurationKey.ACHIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.AddBillButtonPrompt]: stringConfigurationConverter,
  [ConfigurationKey.AddressIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.AllowACHInVT]: booleanConfigurationConverter,
  [ConfigurationKey.AllowArmenianInWebApplications]:
    booleanConfigurationConverter,
  [ConfigurationKey.AllowBillAmountToBeEdited]: booleanConfigurationConverter,
  [ConfigurationKey.AllowBillOverpayment]: booleanConfigurationConverter,
  [ConfigurationKey.AllowChineseInWebApplications]:
    booleanConfigurationConverter,
  [ConfigurationKey.AllowDynamicFeeRefunds]: booleanConfigurationConverter,
  [ConfigurationKey.AllowExpandedPaymentScheduling]:
    booleanConfigurationConverter,
  [ConfigurationKey.AllowKoreanInWebApplications]:
    booleanConfigurationConverter,
  [ConfigurationKey.AllowManualCardEntry]: booleanConfigurationConverter,
  [ConfigurationKey.AllowPaymentPlanAuthorizationUpload]:
    booleanConfigurationConverter,
  [ConfigurationKey.AllowPaymentPlans]: booleanConfigurationConverter,
  [ConfigurationKey.AllowRecurringPayments]: booleanConfigurationConverter,
  [ConfigurationKey.AllowSpanishInWebApplications]:
    booleanConfigurationConverter,
  [ConfigurationKey.AllowVietnameseInWebApplications]:
    booleanConfigurationConverter,
  [ConfigurationKey.AmericanExpressIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.AmexDebitIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.BillSearchInstructionsPrompt]: stringConfigurationConverter,
  [ConfigurationKey.BusinessNameIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.BusinessNameIsVisible]: booleanConfigurationConverter,
  [ConfigurationKey.ChargeConvenienceFee]: booleanConfigurationConverter,
  [ConfigurationKey.CityIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.ConvenienceFeeAbbreviationLabel]:
    stringConfigurationConverter,
  [ConfigurationKey.ConvenienceFeeLabel]: stringConfigurationConverter,
  [ConfigurationKey.CreditFeeDescription]: stringConfigurationConverter,
  [ConfigurationKey.DefaultPaymentOption]: paymentOptionConfigurationConverter,
  [ConfigurationKey.DiscoverDebitIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.DiscoverIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.EmailIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.EnableManualACHEntryforPaymentPlansandRecurringPayments]:
    booleanConfigurationConverter,
  [ConfigurationKey.EnableManualCardEntryforPaymentPlansandRecurringPayments]:
    booleanConfigurationConverter,
  [ConfigurationKey.EnablePaxforPaymentPlansandRecurringPayments]:
    booleanConfigurationConverter,
  [ConfigurationKey.FirstNameIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.FromEmailAddress]: stringConfigurationConverter,
  [ConfigurationKey.FutureDatedPaymentLabel]: stringConfigurationConverter,
  [ConfigurationKey.FutureDatedPaymentsAllowed]: booleanConfigurationConverter,
  [ConfigurationKey.FutureDatedPaymentsNumberOfDaysIntoFutureAllowed]:
    numberConfigurationConverter,
  [ConfigurationKey.IsAcceptingBlindPayments]: booleanConfigurationConverter,
  [ConfigurationKey.L2DataEnabled]: booleanConfigurationConverter,
  [ConfigurationKey.LastNameIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.LocalTimeZone]: timezoneConfigurationConverter,
  [ConfigurationKey.MasterCardIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.MastercardDebitIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.MaxACHPaymentAmount]: numberConfigurationConverter,
  [ConfigurationKey.MaxCreditPaymentAmount]: numberConfigurationConverter,
  [ConfigurationKey.MaxPaymentAmount]: numberConfigurationConverter,
  [ConfigurationKey.MerchantPaymentPlanContractTemplateID]:
    numberConfigurationConverter,
  [ConfigurationKey.MerchantRecurringPaymentContractTemplateID]:
    numberConfigurationConverter,
  [ConfigurationKey.MiddleNameIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.MinACHPaymentAmount]: numberConfigurationConverter,
  [ConfigurationKey.MinCardPaymentAmount]: numberConfigurationConverter,
  [ConfigurationKey.MinCreditPaymentAmount]: numberConfigurationConverter,
  [ConfigurationKey.MobilePhoneNumberIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.MultipleBillPaymentsAllowed]: booleanConfigurationConverter,
  [ConfigurationKey.NoBillsFoundMsg]: stringConfigurationConverter,
  [ConfigurationKey.OnlyAllowChecking]: booleanConfigurationConverter,
  [ConfigurationKey.PayorRelationshipToObligorIsRequired]:
    booleanConfigurationConverter,
  [ConfigurationKey.PayorRelationshipToObligorList]:
    stringConfigurationConverter,
  [ConfigurationKey.PhoneNumberIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.ReceiptText]: stringConfigurationConverter,
  [ConfigurationKey.SearchForBillsPrompt]: stringConfigurationConverter,
  [ConfigurationKey.SendACHReturnEmailsToPayor]: booleanConfigurationConverter,
  [ConfigurationKey.SessionTimeoutInMinutes]: numberConfigurationConverter,
  [ConfigurationKey.StateIsRequired]: booleanConfigurationConverter,
  [ConfigurationKey.TokenizationIsAllowed]: booleanConfigurationConverter,
  [ConfigurationKey.VisaDebitIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.VisaIsAccepted]: booleanConfigurationConverter,
  [ConfigurationKey.ZipIsRequired]: booleanConfigurationConverter,
};
