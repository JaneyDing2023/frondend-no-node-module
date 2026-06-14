"use server";

import { getServerAuthSession } from "@/app/[locale]/auth/configuration";
import { adminRoles } from "@/app/[locale]/auth/RouteAuthorization";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import {
  IMerchantAccountConfiguration,
  IMerchantBillConfiguration,
  IMerchantContactConfiguration,
  IMerchantMinMaxAmountConfigurations,
  IMerchantMultiBillConfiguration,
  IMerchantPaymentConfiguration,
  IMerchantPaymentPlanConfiguration,
  IMerchantRequiredPayorFieldConfiguration,
  IMerchantTransactionReversalConfigurations,
  IUpdateMerchantRequiredPayorFieldConfiguration,
  MerchantConfigurationResult,
} from "@/types/configurations";
import { IMerchantMaintenanceMessageConfiguration } from "@/types/configurations/IMerchantMaintenanceMessageConfiguration";
import { MerchantApplicationConfigurationResult } from "@/types/configurations/MerchantApplicationConfigurationResult";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { TokenizationOption } from "@/types/enums/TokenizationOption";
import { IBaseResponse } from "@/types/IBaseResponse";
import { revalidateTag } from "next/cache";
import { head } from "ramda";
import { create } from "../../../../logger";
import {
  processErrorResponse,
  processResponseErrors,
} from "../ResponseHelpers";
import {
  billConfigurationMap,
  contactConfigurationMap,
  maintenanceMessageConfigurationMap,
  MerchantConfigurationMapper,
  minMaxAmountMap,
  multiBillConfigurationMap,
  paymentAccountMap,
  paymentConfigurationMap,
  receiptConfigurationMap,
  requiredPayorFieldsMap,
  scheduledPaymentsConfigurationMap,
  transactionReversalConfigurationMap,
} from "./MerchantConfigurationActions.mappings";
import {
  ConfigurationServiceMerchantConfigurationResponse,
  IMerchantPaymentConfigurationResponse,
  IPaymentAccountConfigurationResponse,
} from "./MerchantConfigurationActions.types";

async function getMerchantConfigurations<T>(
  methodName: string,
  merchant: string,
  mapper: MerchantConfigurationMapper<T>
): Promise<MerchantConfigurationResult<T>> {
  const session = await getServerAuthSession();
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: methodName,
    merchant: merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get merchant configurations.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info(`Starting ${methodName}`, {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/MerchantConfiguration/get`,
      {
        body: JSON.stringify({
          merchant: {
            merchantName: merchantName,
          },
          configurationKeys: mapper.getKeys(),
        }),
        cache: "no-store",
        next: {
          // revalidate: process.env.NODE_ENV === "development" ? 2 : 120, //cache revalidate (in seconds)
          tags: [`configurations/${merchant}`],
        },
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(`${methodName} resulted in an error`, {
        status: response.status,
        error,
      });

      return {
        isSuccessful: false,
        message: error || "An error has occurred trying to get configurations",
      };
    }

    const result: ConfigurationServiceMerchantConfigurationResponse =
      await response.json();

    if (!result.isSuccess) {
      const error = processResponseErrors(result) || "Unknown error";

      logger.warn("Error occurred trying to get configurations.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info(`Completed ${methodName}`, { result });

    return {
      merchantConfigValues: mapper.apply(result.merchantConfigValues) as T,
      merchantFriendlyName: result.friendlyName,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error(`Error getting configurations ${methodName}`, e, {
      Merchant: merchant,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get configurations",
    };
  }
}

export async function getRequiredPayorFieldConfigurations(
  merchant: string
): Promise<
  MerchantConfigurationResult<IMerchantRequiredPayorFieldConfiguration>
> {
  return getMerchantConfigurations(
    "getRequiredPayorFieldConfigurations",
    merchant,
    new MerchantConfigurationMapper(requiredPayorFieldsMap)
  );
}

export async function updateRequiredPayorFieldConfigurations(
  merchant: string,
  configurations: IUpdateMerchantRequiredPayorFieldConfiguration
): Promise<IBaseResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const methodName = "updateRequiredPayorFieldConfigurations";
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: methodName,
    merchant: merchantName,
    userName: profile?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn(
      "User is not authorized to update required payor field configurations."
    );

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info(`Starting ${methodName}`, {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/MerchantConfiguration/update`,
      {
        body: JSON.stringify({
          merchant: {
            merchantName: merchantName,
          },
          application: "VirtualTerminal",
          configurationValues: configurations,
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(`${methodName} resulted in an error`, { error });

      return {
        isSuccessful: false,
        message:
          error || "An error has occurred trying to update configurations",
      };
    }

    const result: ConfigurationServiceMerchantConfigurationResponse =
      await response.json();

    if (!result.isSuccess) {
      const error = processResponseErrors(result) || "Unknown error";

      logger.warn("Error occurred trying to update configurations.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info(`Completed ${methodName}`, { result });

    revalidateTag(`configurations/${merchant}`, "max");

    return {
      isSuccessful: true,
      message: result.hasMessage ? result.returnMessages.join(", ") : "",
    };
  } catch (e) {
    logger.error(`Error updating configurations ${methodName}`, e, {
      Merchant: merchant,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to update configurations",
    };
  }
}

export async function getMinMaxAmountConfigurations(
  merchant: string
): Promise<MerchantConfigurationResult<IMerchantMinMaxAmountConfigurations>> {
  return getMerchantConfigurations(
    "getMinMaxAmountConfiguration",
    merchant,
    new MerchantConfigurationMapper(minMaxAmountMap)
  );
}

export async function getMerchantPaymentConfigurations(
  merchant: string
): Promise<MerchantConfigurationResult<IMerchantPaymentConfiguration>> {
  const result =
    await getMerchantConfigurations<IMerchantPaymentConfigurationResponse>(
      "getMerchantPaymentConfigurations",
      merchant,
      new MerchantConfigurationMapper(paymentConfigurationMap)
    );

  if (result.isSuccessful) {
    const allowAch =
      result.merchantConfigValues.allowACHInVT &&
      result.merchantConfigValues.achIsAccepted;
    const allowCredit =
      result.merchantConfigValues.americanExpressIsAccepted ||
      result.merchantConfigValues.discoverIsAccepted ||
      result.merchantConfigValues.masterCardIsAccepted ||
      result.merchantConfigValues.visaIsAccepted;
    const allowDebit =
      result.merchantConfigValues.amexDebitIsAccepted ||
      result.merchantConfigValues.discoverDebitIsAccepted ||
      result.merchantConfigValues.mastercardDebitIsAccepted ||
      result.merchantConfigValues.visaDebitIsAccepted;
    const allowedOptions: PaymentOption[] = [];

    if (allowCredit) {
      allowedOptions.push(PaymentOption.Credit);
    }

    if (allowAch) {
      allowedOptions.push(PaymentOption.ACH);
    }

    if (allowCredit || allowDebit) {
      allowedOptions.push(PaymentOption.PinPad);
      allowedOptions.push(PaymentOption.PinPadManual);
    }

    const defaultPaymentOption =
      (allowedOptions.includes(result.merchantConfigValues.defaultPaymentOption)
        ? result.merchantConfigValues.defaultPaymentOption ===
          PaymentOption.Debit
          ? PaymentOption.PinPad
          : result.merchantConfigValues.defaultPaymentOption
        : head(allowedOptions)) || PaymentOption.Credit;

    return {
      isSuccessful: result.isSuccessful,
      merchantFriendlyName: result.merchantFriendlyName,
      merchantConfigValues: {
        futureDatedPaymentsAllowed:
          result.merchantConfigValues.futureDatedPaymentsAllowed,
        futureDatedPaymentLabel:
          result.merchantConfigValues.futureDatedPaymentLabel || "Payment Date",
        allowAch,
        allowCredit,
        allowDebit,
        allowManualCardEntry: result.merchantConfigValues.allowManualCardEntry,
        americanExpressIsAccepted:
          result.merchantConfigValues.americanExpressIsAccepted,
        discoverIsAccepted: result.merchantConfigValues.discoverIsAccepted,
        masterCardIsAccepted: result.merchantConfigValues.masterCardIsAccepted,
        visaIsAccepted: result.merchantConfigValues.visaIsAccepted,
        onlyAllowChecking: result.merchantConfigValues.onlyAllowChecking,
        chargeConvenienceFee: result.merchantConfigValues.chargeConvenienceFee,
        convenienceFeeLabel:
          result.merchantConfigValues.convenienceFeeLabel || "Fee",
        defaultPaymentOption,
        firstNameIsRequired: result.merchantConfigValues.firstNameIsRequired,
        middleNameIsRequired: result.merchantConfigValues.middleNameIsRequired,
        lastNameIsRequired: result.merchantConfigValues.lastNameIsRequired,
        addressIsRequired: result.merchantConfigValues.addressIsRequired,
        cityIsRequired: result.merchantConfigValues.cityIsRequired,
        stateIsRequired: result.merchantConfigValues.stateIsRequired,
        zipIsRequired: result.merchantConfigValues.zipIsRequired,
        phoneNumberIsRequired:
          result.merchantConfigValues.phoneNumberIsRequired,
        mobilePhoneNumberIsRequired:
          result.merchantConfigValues.mobilePhoneNumberIsRequired,
        emailIsRequired: result.merchantConfigValues.emailIsRequired,
        minCreditPaymentAmount:
          result.merchantConfigValues.minCreditPaymentAmount,
        maxCreditPaymentAmount:
          result.merchantConfigValues.maxCreditPaymentAmount,
        minACHPaymentAmount: result.merchantConfigValues.minACHPaymentAmount,
        maxACHPaymentAmount: result.merchantConfigValues.maxACHPaymentAmount,
        futureDatedPaymentsNumberOfDaysIntoFutureAllowed:
          result.merchantConfigValues
            .futureDatedPaymentsNumberOfDaysIntoFutureAllowed,
        tokenizationIsAllowed:
          result.merchantConfigValues.tokenizationIsAllowed,
        isAcceptingBlindPayments:
          result.merchantConfigValues.isAcceptingBlindPayments,
        multipleBillPaymentsAllowed:
          result.merchantConfigValues.multipleBillPaymentsAllowed,
        l2DataEnabled: result.merchantConfigValues.l2DataEnabled,
      },
    };
  } else {
    return {
      isSuccessful: false,
      message: result.message,
    };
  }
}

export async function getMerchantAccountConfigurations(
  merchant: string
): Promise<MerchantConfigurationResult<IMerchantAccountConfiguration>> {
  const result =
    await getMerchantConfigurations<IPaymentAccountConfigurationResponse>(
      "getMerchantAccountConfigurations",
      merchant,
      new MerchantConfigurationMapper(paymentAccountMap)
    );

  if (result.isSuccessful) {
    const allowAch =
      result.merchantConfigValues.allowACHInVT &&
      result.merchantConfigValues.achIsAccepted;
    const allowCredit =
      result.merchantConfigValues.americanExpressIsAccepted ||
      result.merchantConfigValues.discoverIsAccepted ||
      result.merchantConfigValues.masterCardIsAccepted ||
      result.merchantConfigValues.visaIsAccepted;
    const allowedOptions: TokenizationOption[] = [];

    if (allowCredit) {
      allowedOptions.push(TokenizationOption.Credit);
    }

    if (allowAch) {
      allowedOptions.push(TokenizationOption.ACH);
    }

    const defaultPaymentOption =
      (allowedOptions.includes(result.merchantConfigValues.defaultPaymentOption)
        ? result.merchantConfigValues.defaultPaymentOption
        : head(allowedOptions)) || PaymentOption.Credit;

    return {
      isSuccessful: result.isSuccessful,
      merchantFriendlyName: result.merchantFriendlyName,
      merchantConfigValues: {
        allowAch,
        allowManualCardEntry: result.merchantConfigValues.allowManualCardEntry,
        americanExpressIsAccepted:
          result.merchantConfigValues.americanExpressIsAccepted,
        discoverIsAccepted: result.merchantConfigValues.discoverIsAccepted,
        masterCardIsAccepted: result.merchantConfigValues.masterCardIsAccepted,
        visaIsAccepted: result.merchantConfigValues.visaIsAccepted,
        onlyAllowChecking: result.merchantConfigValues.onlyAllowChecking,
        defaultPaymentOption,
        firstNameIsRequired: result.merchantConfigValues.firstNameIsRequired,
        middleNameIsRequired: result.merchantConfigValues.middleNameIsRequired,
        lastNameIsRequired: result.merchantConfigValues.lastNameIsRequired,
        addressIsRequired: result.merchantConfigValues.addressIsRequired,
        cityIsRequired: result.merchantConfigValues.cityIsRequired,
        stateIsRequired: result.merchantConfigValues.stateIsRequired,
        zipIsRequired: result.merchantConfigValues.zipIsRequired,
        phoneNumberIsRequired:
          result.merchantConfigValues.phoneNumberIsRequired,
        mobilePhoneNumberIsRequired:
          result.merchantConfigValues.mobilePhoneNumberIsRequired,
        emailIsRequired: result.merchantConfigValues.emailIsRequired,
        tokenizationIsAllowed:
          result.merchantConfigValues.tokenizationIsAllowed,
      },
    };
  } else {
    return {
      isSuccessful: false,
      message: result.message,
    };
  }
}

export async function getMerchantFromAddressConfiguration(
  merchant: string
): Promise<MerchantConfigurationResult<IMerchantContactConfiguration>> {
  const result = await getMerchantConfigurations<IMerchantContactConfiguration>(
    "getMerchantFromAddressConfiguration",
    merchant,
    new MerchantConfigurationMapper(contactConfigurationMap)
  );

  if (result.isSuccessful) {
    return {
      isSuccessful: true,
      merchantFriendlyName: result.merchantFriendlyName || "",
      merchantConfigValues: {
        fromEmailAddress:
          result.merchantConfigValues.fromEmailAddress ||
          "no-reply@heartland.us",
      },
    };
  } else {
    return {
      isSuccessful: false,
      message: result.message,
    };
  }
}

export async function getMerchantMultiBillConfiguration(
  merchant: string
): Promise<MerchantConfigurationResult<IMerchantMultiBillConfiguration>> {
  return getMerchantConfigurations(
    "getMerchantMultiBillConfiguration",
    merchant,
    new MerchantConfigurationMapper(multiBillConfigurationMap)
  );
}

export async function getMerchantBillConfiguration(
  merchant: string
): Promise<MerchantConfigurationResult<IMerchantBillConfiguration>> {
  return getMerchantConfigurations(
    "getMerchantBillConfiguration",
    merchant,
    new MerchantConfigurationMapper(billConfigurationMap)
  );
}

export async function getMerchantPaymentPlanConfiguration(
  merchant: string
): Promise<MerchantConfigurationResult<IMerchantPaymentPlanConfiguration>> {
  return getMerchantConfigurations(
    "getMerchantPaymentPlanConfiguration",
    merchant,
    new MerchantConfigurationMapper(scheduledPaymentsConfigurationMap)
  );
}

export async function getTransactionReversalConfigurations(
  merchant: string
): Promise<
  MerchantConfigurationResult<IMerchantTransactionReversalConfigurations>
> {
  return getMerchantConfigurations(
    "getTransactionReversalConfigurations",
    merchant,
    new MerchantConfigurationMapper(transactionReversalConfigurationMap)
  );
}

export async function getMerchantReceiptTextConfiguration(
  merchant: string
): Promise<MerchantConfigurationResult<{ receiptText: string }>> {
  return getMerchantConfigurations(
    "getMerchantReceiptTextConfiguration",
    merchant,
    new MerchantConfigurationMapper(receiptConfigurationMap)
  );
}

export async function updateReceiptTextConfiguration(
  merchant: string,
  receiptText: string
): Promise<IBaseResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const methodName = "updateReceiptTextConfiguration";
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: methodName,
    merchant: merchantName,
    userName: session?.user?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn("User is not authorized to update receipt text configuration.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info(`Starting ${methodName}`, {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/MerchantConfiguration/update`,
      {
        body: JSON.stringify({
          merchant: {
            merchantName: merchantName,
          },
          application: "VirtualTerminal",
          configurationValues: { receiptText },
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(`${methodName} resulted in an error`, { error });

      return {
        isSuccessful: false,
        message:
          error || "An error has occurred trying to update the receipt text",
      };
    }

    const result: ConfigurationServiceMerchantConfigurationResponse =
      await response.json();

    if (!result.isSuccess) {
      const error = processResponseErrors(result) || "Unknown error";

      logger.warn("Error occurred trying to update the receipt text.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info(`Completed ${methodName}`, { result });

    revalidateTag(`configurations/${merchant}`, "max");

    return {
      isSuccessful: true,
      message: result.hasMessage ? result.returnMessages.join(", ") : "",
    };
  } catch (e) {
    logger.error("Error updating the receipt text", e, {
      Merchant: merchant,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to update the receipt text",
    };
  }
}

export async function getMerchantActiveApplications(
  merchant: string
): Promise<MerchantApplicationConfigurationResult> {
  const session = await getServerAuthSession();

  const logger = create({
    method: "getMerchantActiveApplications",
    merchant,
    userName: session?.user?.userName,
  });

  const merchantName = decodeURIComponent(merchant);

  logger.info(`Starting getMerchantActiveApplications`, {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/MerchantApplications/get`,
      {
        body: JSON.stringify({
          merchant: {
            merchantName: merchantName,
          },
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(`getMerchantApplications resulted in an error`, {
        status: response.status,
        error,
      });

      return {
        isSuccessful: false,
        message:
          error ||
          "An error has occurred trying to get the merchant's active applications",
      };
    }

    const result = await response.json();

    if (!result.isSuccess) {
      const error = processResponseErrors(result) || "Unknown error";

      logger.warn(
        "Error occurred trying to get merchant's active applications.",
        {
          error,
        }
      );

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info(`Completed getMerchantActiveApplications`);

    return {
      merchantApplications: result.merchantApplications,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error(
      `Error getting configurations getMerchantActiveApplications`,
      e,
      {
        Merchant: merchant,
      }
    );

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get the merchant's active applications.",
    };
  }
}

export async function getMerchantMaintenanceMessageConfigurations(
  merchant: string
): Promise<
  MerchantConfigurationResult<IMerchantMaintenanceMessageConfiguration>
> {
  return getMerchantConfigurations(
    "getMerchantMaintenanceMessageConfigurations",
    merchant,
    new MerchantConfigurationMapper(maintenanceMessageConfigurationMap)
  );
}
