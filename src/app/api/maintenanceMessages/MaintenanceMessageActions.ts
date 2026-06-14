"use server";

import { adminRoles } from "@/app/[locale]/auth/RouteAuthorization";
import { getServerAuthSession } from "@/app/[locale]/auth/configuration";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { IBaseResponse } from "@/types/IBaseResponse";
import { Application } from "@/types/enums/Application";
import {
  MaintenanceMessageDetailResult,
  MaintenanceMessagesResult,
} from "@/types/maintenanceMessages";
import { ICreateMaintenanceMessageRequest } from "@/types/maintenanceMessages/ICreateMaintenanceMessageRequest";
import { IUpdateMaintenanceMessageRequest } from "@/types/maintenanceMessages/IUpdateMaintenanceMessageRequest";
import { revalidateTag } from "next/cache";
import { create } from "../../../../logger";
import { mapImpersonationCookies } from "../ImpersonationCookieMapper";
import {
  processErrorResponse,
  processResponseErrors,
} from "../ResponseHelpers";
import { IConfigurationServiceResponseBase } from "../merchantConfigurations/IConfigurationServiceResponseBase";
import {
  ConfigurationServiceMaintenanceMessageListResponse,
  ConfigurationServiceMaintenanceMessageResponse,
} from "./MaintenanceMessages.types";

export async function getMerchantMaintenanceMessages(
  merchantName: string
): Promise<MaintenanceMessagesResult> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const logger = create({
    method: "getMerchantMaintenanceMessages",
    merchantName: decodedMerchantName,
    userName: profile?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn("User is not authorized to get maintenance messages.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get merchant maintenance messages.");

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/maintenancemessage/list`,
      {
        body: JSON.stringify({
          merchant: { merchantName: decodedMerchantName },
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
        next: {
          tags: ["maintenance-messages"],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred while fetching maintenance messages.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result: ConfigurationServiceMaintenanceMessageListResponse =
      await response.json();

    if (!result.isSuccess) {
      const error =
        processResponseErrors(result) ||
        "Error retrieving maintenance messages.";

      logger.warn("Error occurred while fetching maintenance messages.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed fetch maintenance messages.");

    return {
      isSuccessful: true,
      messages: result.messages || [],
    };
  } catch (e) {
    logger.error("Error fetching maintenance messages.", e, {
      merchantName: decodedMerchantName,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred fetching maintenance messages.",
    };
  }
}

export async function getMerchantMaintenanceMessageById(
  merchantName: string,
  maintenanceMessageId: string
): Promise<MaintenanceMessageDetailResult> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const logger = create({
    method: "getMerchantMaintenanceMessageById",
    merchantName: decodedMerchantName,
    maintenanceMessageId,
    userName: profile?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn("User is not authorized to get maintenance message details.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get merchant maintenance message.", {
    merchantName: decodedMerchantName,
    maintenanceMessageId,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/maintenancemessage/get`,
      {
        body: JSON.stringify({
          merchant: { merchantName: decodedMerchantName },
          maintenanceMessageId,
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
        next: {
          tags: [`maintenance-messages/${maintenanceMessageId}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred while fetching maintenance message.", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result: ConfigurationServiceMaintenanceMessageResponse =
      await response.json();

    if (!result.isSuccess) {
      const error =
        processResponseErrors(result) ||
        "Error retrieving maintenance message.";

      logger.warn("Error occurred while fetching maintenance message.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed fetch maintenance message.");

    return {
      isSuccessful: true,
      detail: result.message,
    };
  } catch (e) {
    logger.error("Error fetching maintenance message.", e, {
      merchantName: decodedMerchantName,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred fetching maintenance message.",
    };
  }
}

export async function deleteMerchantMaintenanceMessage(
  merchantName: string,
  maintenanceMessageId: number
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const logger = create({
    method: "deleteMerchantMaintenanceMessage",
    merchantName: decodedMerchantName,
    maintenanceMessageId,
    userName: profile?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn("User is not authorized to delete a maintenance message.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting delete merchant maintenance message.", {
    merchantName: decodedMerchantName,
    maintenanceMessageId,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/maintenancemessage/delete`,
      {
        body: JSON.stringify({
          merchant: { merchantName: decodedMerchantName },
          maintenanceMessageId,
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred while deleting maintenance message.", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result: IConfigurationServiceResponseBase = await response.json();

    if (!result.isSuccess) {
      const error =
        processResponseErrors(result) || "Error deleting maintenance message.";

      logger.warn("Error occurred while deleting maintenance message.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed delete maintenance message.");

    return {
      isSuccessful: true,
      message: result.hasMessage ? result.returnMessages.join(", ") : "",
    };
  } catch (e) {
    logger.error("Error deleting maintenance message.", e, {
      merchantName: decodedMerchantName,
      maintenanceMessageId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred deleting maintenance message.",
    };
  }
}

export async function revalidateMaintenanceMessages() {
  const session = await getServerAuthSession();

  if (!session) {
    return;
  }
  revalidateTag("maintenance-messages", "max");
}

export async function createMerchantMaintenanceMessage(
  merchantName: string,
  request: ICreateMaintenanceMessageRequest
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const logger = create({
    method: "createMerchantMaintenanceMessage",
    merchantName: decodedMerchantName,
    userName: profile?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn("User is not authorized to create a maintenance message.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting create merchant maintenance message.", {
    merchantName: decodedMerchantName,
  });

  const req = {
    ...request,
    application: Application.VirtualTerminal,
    merchant: { merchantName: decodedMerchantName },
  };

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/maintenancemessage/create`,
      {
        body: JSON.stringify(req),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred while creating maintenance message.", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result: IConfigurationServiceResponseBase = await response.json();

    if (!result.isSuccess) {
      const error =
        processResponseErrors(result) || "Error creating maintenance message.";

      logger.warn("Error occurred while creating maintenance message.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    revalidateTag("maintenance-messages", "max");

    logger.info("Completed creating maintenance message.");

    return {
      isSuccessful: true,
      message: result.hasMessage ? result.returnMessages.join(", ") : "",
    };
  } catch (e) {
    logger.error("Error creating maintenance message.", e, {
      merchantName: decodedMerchantName,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred creating maintenance message.",
    };
  }
}

export async function updateMerchantMaintenanceMessage(
  merchantName: string,
  request: IUpdateMaintenanceMessageRequest
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const decodedMerchantName = decodeURIComponent(merchantName);
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "updateMerchantMaintenanceMessage",
    merchantName: decodedMerchantName,
    userName: profile?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn("User is not authorized to update a maintenance message.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting update merchant maintenance message.", {
    merchantName: decodedMerchantName,
  });

  const req = {
    ...request,
    application: Application.VirtualTerminal,
    merchant: { merchantName: decodedMerchantName },
  };

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/maintenancemessage/update`,
      {
        body: JSON.stringify(req),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred while updating maintenance message.", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result: IConfigurationServiceResponseBase = await response.json();

    if (!result.isSuccess) {
      const error =
        processResponseErrors(result) || "Error updating maintenance message.";

      logger.warn("Error occurred while updating maintenance message.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }
    logger.info("Completed updating maintenance message.");

    return {
      isSuccessful: true,
      message: result.hasMessage ? result.returnMessages.join(", ") : "",
    };
  } catch (e) {
    logger.error("Error updating maintenance message.", e, {
      merchantName: decodedMerchantName,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred updating maintenance message.",
    };
  }
}
