"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { IApiKeyResponse } from "@/types/IApiKeyResponse";
import { create } from "../../../logger";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";

export async function getApiKey(): Promise<IApiKeyResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getApiKey",
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get API key.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
      apiKey: "",
    };
  }

  logger.info("Starting Get APIKey for the current user");

  try {
    const response = await fetch(`${process.env.VTPLUS_BASE_API_URL}/apikey`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token.accessToken}`,
        Cookie: mapImpersonationCookies(store),
      },
    });

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(
        "Getting api key for the current user resulted in an error.",
        {
          error,
        }
      );

      return {
        isSuccessful: false,
        message: error,
        apiKey: "",
      };
    }

    const result = await response.json();

    logger.info("Successfully created APIKey for user.");

    return {
      apiKey: result.apiKey,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error(
      "An error has occurred trying to get an APIKey for the current user.",
      e
    );

    return {
      isSuccessful: false,
      apiKey: "",
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get an APIKey for the current user.",
    };
  }
}
