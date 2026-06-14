import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { Timezone } from "@/types/enums/Timezone";
import { TokenizationOption } from "@/types/enums/TokenizationOption";
import { IMerchantConfiguration } from "./MerchantConfigurationActions.types";

export type ConverterFunction = (
  configurations: IMerchantConfiguration[]
) => (key: ConfigurationKey) => unknown;

export const tokenizationOptionConfigurationConverter: ConverterFunction = (
  configurations: IMerchantConfiguration[]
) => {
  return (key: ConfigurationKey): TokenizationOption => {
    const configuration = configurations.find((x) => x.key === key);

    if (configuration) {
      return TokenizationOption[
        configuration.value as keyof typeof TokenizationOption
      ];
    }

    return TokenizationOption.Credit;
  };
};

export const paymentOptionConfigurationConverter: ConverterFunction = (
  configurations: IMerchantConfiguration[]
) => {
  return (key: ConfigurationKey): PaymentOption => {
    const configuration = configurations.find((x) => x.key === key);

    if (configuration) {
      return PaymentOption[configuration.value as keyof typeof PaymentOption];
    }

    return PaymentOption.Credit;
  };
};

export const timezoneConfigurationConverter: ConverterFunction = (
  configurations: IMerchantConfiguration[]
) => {
  return (key: ConfigurationKey): Timezone => {
    const configuration = configurations.find((x) => x.key === key);

    if (configuration) {
      return Timezone[configuration.value as keyof typeof Timezone];
    }

    return Timezone.UTC;
  };
};

export const numberConfigurationConverter: ConverterFunction = (
  configurations: IMerchantConfiguration[]
) => {
  return (key: ConfigurationKey) => {
    const configuration = configurations.find((x) => x.key === key);

    if (configuration) {
      return Number(configuration.value.replace(",", ""));
    }

    return 0;
  };
};

export const booleanConfigurationConverter: ConverterFunction = (
  configurations: IMerchantConfiguration[]
) => {
  return (key: ConfigurationKey) => {
    const configuration = configurations.find((x) => x.key === key);

    if (configuration) {
      return configuration.value === "1";
    }

    return false;
  };
};

export const stringConfigurationConverter: ConverterFunction = (
  configurations: IMerchantConfiguration[]
) => {
  return (key: ConfigurationKey) => {
    const configuration = configurations.find((x) => x.key === key);

    if (configuration) {
      return configuration.value;
    }

    return "";
  };
};
