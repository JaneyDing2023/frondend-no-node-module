"use server";

import { Application } from "@/types/enums/Application";
import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { map, mergeAll, pick } from "ramda";
import { v4 } from "uuid";
import { booleanConfigurationConverter } from "./merchantConfigurations/MerchantConfiguration.converters";
import { ConfigurationServiceMerchantConfigurationResponse } from "./merchantConfigurations/MerchantConfigurationActions.types";
import { processErrorResponse, processResponseErrors } from "./ResponseHelpers";
import { IUserGroupResponse } from "./types/UserGroup.types";

type MerchantBooleanConfigurationResponse<
  K extends readonly ConfigurationKey[] = ConfigurationKey[],
  TSuccess = boolean,
> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      merchantConfigValues: Record<K[number], boolean>;
    }
  : { isSuccessful: TSuccess; message: string };

export async function getMerchantBooleanConfiguration<
  K extends readonly ConfigurationKey[],
>(merchant: string, keys: K): Promise<MerchantBooleanConfigurationResponse<K>> {
  const merchantName = decodeURIComponent(merchant);

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/MerchantConfiguration/get`,
      {
        body: JSON.stringify({
          merchant: { merchantName },
          configurationKeys: keys,
        }),
        next: {
          revalidate: process.env.NODE_ENV === "development" ? 2 : 900, //cache revalidate (in seconds)
        },
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      return {
        isSuccessful: false,
        message:
          error ||
          "An error has occurred trying to get the merchant's configurations",
      };
    }

    const result: ConfigurationServiceMerchantConfigurationResponse =
      await response.json();

    if (!result.isSuccess) {
      const error =
        processResponseErrors(result) ||
        "Unknown error getting merchant configurations";

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const converter = booleanConfigurationConverter(
      result.merchantConfigValues
    );
    return {
      isSuccessful: true,
      merchantConfigValues: mergeAll(
        map(
          (key: ConfigurationKey) => ({ [key.toString()]: converter(key) }),
          keys
        )
      ) as Record<K[number], boolean>,
    };
  } catch (e) {
    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get configurations",
    };
  }
}

export async function getUserGroupConfiguration(
  userGroupId: number
): Promise<UserGroupResponse> {
  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/userservice/api/usergroup/getUserGroupInfo`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
          globalTransactionId: v4(),
          application: Application.VirtualTerminal,
          userGroupId,
        }),
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as IUserGroupResponse;
    if (result.isSuccess === false) {

      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages.map((m) => m.messageText).join(", ")
          : "Error occurred while trying to get the user group",
      };
    }

    return {
      group: pick(
        [
          "userGroupId",
          "isActive",
          "assignedMerchants",
          "userGroupId",
          "name",
          "createdByHeartlandUserId",
          "updatedByHeartlandUserId",
          "redirectOnLogoutOrTimeout",
          "externalRedirectUrl",
          "allowUserAdministration",
          "allowUsersToChangePassword",
          "passwordChangeExternalUrl",
          "requireMerchantSelection",
          "preventVirtualTerminalAccess",
          "recurringPaymentDisplayName",
          "useNewVirtualTerminal",
          "inAppUserGroupMessage",
          "mobileCashierRolloutDate",
          "credentialManagerRolloutDate",
          "cashierRolloutDate",
        ],
        result
      ),
      isSuccessful: true,
    };
  } catch (e) {
    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get the user group",
    };
  }
}
