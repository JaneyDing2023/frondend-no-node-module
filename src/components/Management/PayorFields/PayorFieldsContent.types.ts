import { IUpdateMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IUpdateMerchantRequiredPayorFieldConfiguration";

export interface IPayorForm {
  selectedFields: string[];
}

// configration service expects "1" and "0" instead of true/false
export function mapSelectedFieldsToConfigValues(
  selectedFields: string[]
): IUpdateMerchantRequiredPayorFieldConfiguration {
  const selectedFieldsSet = new Set(selectedFields);

  const config: IUpdateMerchantRequiredPayorFieldConfiguration = {
    firstNameIsRequired: selectedFieldsSet.has("FirstNameIsRequired")
      ? "1"
      : "0",
    middleNameIsRequired: selectedFieldsSet.has("MiddleNameIsRequired")
      ? "1"
      : "0",
    lastNameIsRequired: selectedFieldsSet.has("LastNameIsRequired") ? "1" : "0",
    addressIsRequired: selectedFieldsSet.has("AddressIsRequired") ? "1" : "0",
    cityIsRequired: selectedFieldsSet.has("CityIsRequired") ? "1" : "0",
    stateIsRequired: selectedFieldsSet.has("StateIsRequired") ? "1" : "0",
    zipIsRequired: selectedFieldsSet.has("ZipIsRequired") ? "1" : "0",
    phoneNumberIsRequired: selectedFieldsSet.has("PhoneNumberIsRequired")
      ? "1"
      : "0",
    emailIsRequired: selectedFieldsSet.has("EmailIsRequired") ? "1" : "0",
    mobilePhoneNumberIsRequired: selectedFieldsSet.has(
      "MobilePhoneNumberIsRequired"
    )
      ? "1"
      : "0",
    businessNameIsRequired: selectedFieldsSet.has("BusinessNameIsRequired")
      ? "1"
      : "0",
    businessNameIsVisible: selectedFieldsSet.has("BusinessNameIsVisible")
      ? "1"
      : "0",
  };

  return config;
}
