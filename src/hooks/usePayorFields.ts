import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import { useMemo } from "react";

export interface IPayorField {
  configKey: ConfigurationKey;
  displayName: string;
}

export default function usePayorFields(
  merchantPayorFieldConfiguration: IMerchantRequiredPayorFieldConfiguration
): [allPayorFields: IPayorField[], enabledPayorFields: string[]] {
  const currentPayorFieldMap = useMemo(() => {
    const baseFields: [
      keyof IMerchantRequiredPayorFieldConfiguration,
      ConfigurationKey,
      string,
    ][] = [
      [
        "firstNameIsRequired",
        ConfigurationKey.FirstNameIsRequired,
        "First Name",
      ],
      [
        "middleNameIsRequired",
        ConfigurationKey.MiddleNameIsRequired,
        "Middle Name",
      ],
      ["lastNameIsRequired", ConfigurationKey.LastNameIsRequired, "Last Name"],
      ["addressIsRequired", ConfigurationKey.AddressIsRequired, "Address"],
      ["cityIsRequired", ConfigurationKey.CityIsRequired, "City"],
      ["stateIsRequired", ConfigurationKey.StateIsRequired, "State"],
      ["emailIsRequired", ConfigurationKey.EmailIsRequired, "Email Address"],
      ["zipIsRequired", ConfigurationKey.ZipIsRequired, "Zip"],
      [
        "mobilePhoneNumberIsRequired",
        ConfigurationKey.MobilePhoneNumberIsRequired,
        "Mobile Phone Number",
      ],
    ];

    if (merchantPayorFieldConfiguration.businessNameIsVisible) {
      baseFields.push([
        "businessNameIsRequired",
        ConfigurationKey.BusinessNameIsRequired,
        "Business Name",
      ]);
    }

    return baseFields;
  }, [merchantPayorFieldConfiguration.businessNameIsVisible]);

  const allPayorFields = useMemo((): IPayorField[] => {
    return currentPayorFieldMap.map(([, configKey, displayName]) => ({
      configKey,
      displayName,
    }));
  }, [currentPayorFieldMap]);

  const enabledPayorFields = useMemo((): string[] => {
    return currentPayorFieldMap
      .filter(([fieldKey]) => merchantPayorFieldConfiguration[fieldKey])
      .map(([, configKey]) => configKey);
  }, [currentPayorFieldMap, merchantPayorFieldConfiguration]);

  return [allPayorFields, enabledPayorFields];
}
