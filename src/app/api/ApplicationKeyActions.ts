"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { IApplicationKeyResponse } from "@/types/IApplicationKeyResponse";
import { create } from "../../../logger";
import { processErrorResponse } from "./ResponseHelpers";

export async function getApplicationKey(): Promise<IApplicationKeyResponse> {
  const { session, token } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getApplicationKey",
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get application key.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
      applicationKey: "",
    };
  }

  logger.info("Starting Get Application Key for the current user");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/applicationkey`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(
        "Getting application key for the current user resulted in an error.",
        {
          error,
        }
      );

      return {
        isSuccessful: false,
        message: error,
        applicationKey: "",
      };
    }

    const result = await response.text();

    logger.info("Successfully created application key for user.");

    return {
      applicationKey: result,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error(
      "An error has occurred trying to get an application key for the current user.",
      e
    );

    return {
      isSuccessful: false,
      applicationKey: "",
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get an application key for the current user.",
    };
  }
}
