"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { IUserGuideResponse } from "@/types/IUserGuideResponse";
import { create } from "../../../logger";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";

export async function getUserGuide(): Promise<IUserGuideResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getUserGuide",
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get user guide.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting getUserGuide");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/userGuide`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting user guide resulted in an error.", { error });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed getting user guide");

    return await response.json();
  } catch (e) {
    logger.error("Error getting user guide", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to fetch the user guide.",
    };
  }
}
