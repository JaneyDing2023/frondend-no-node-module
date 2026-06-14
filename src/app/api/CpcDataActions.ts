"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { IBaseResponse } from "@/types/IBaseResponse";
import { IUpdateCpcDataRequest } from "@/types/IUpdateCpcDataRequest";
import { create } from "../../../logger";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";

export async function updateCpcData(
  merchantName: string,
  request: IUpdateCpcDataRequest
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "updateCpcData",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to update CPC data.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting updateCpcData", {
    merchantName,
    request: request,
  });

  try {
    const response = await fetch(
      `
      ${process.env.VTPLUS_BASE_API_URL}/cpcdata/${merchantName}`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "PUT",
        body: JSON.stringify(request),
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Updating cpc data resulted in an error.", { error });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed updating cpc data", { merchantName, request });

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error updating cpc data", e, {
      request,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to update cpc data.",
    };
  }
}
