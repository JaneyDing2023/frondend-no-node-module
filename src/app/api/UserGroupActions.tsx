"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { Application } from "@/types/enums/Application";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { pick } from "ramda";
import { v4 } from "uuid";
import { create } from "../../../logger";
import { getServerAuthSession } from "../[locale]/auth/configuration";
import { processErrorResponse } from "./ResponseHelpers";
import { IUserGroupResponse } from "./types/UserGroup.types";

export async function getUserGroup(
  userGroupId: number
): Promise<UserGroupResponse> {
  const session = await getServerAuthSession();
  const logger = create({
    method: "getUserGroup",
    userGroupId,
  });

  if (!session) {
    logger.warn("User is not authorized to get user group.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get user group");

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

      logger.warn("Getting the user group resulted in an error", {
        error,
        status: response.status,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as IUserGroupResponse;

    logger.info("Completed getting user group");

    if (result.isSuccess === false) {
      logger.warn("Getting user group was not successful", {
        message: result.returnMessages,
      });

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
    logger.error("Error getting user group", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get the user group",
    };
  }
}

export async function getCurrentUserGroup(): Promise<UserGroupResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);

  return getUserGroup(profile?.userGroupId ?? 0);
}
