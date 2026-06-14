"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import {
  IAchFeeRequest,
  ICreditFeeRequest,
  ISavedAccountFeeRequest,
} from "@/types/ConvenienceFeeRequest";
import {
  IAchFeeResponse,
  IBaseFeeResponse,
} from "@/types/ConvenienceFeeResponse";
import { create } from "../../../logger";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";

export async function getCreditFeeAsync(
  request: ICreditFeeRequest,
  merchantName: string
): Promise<IBaseFeeResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getCreditFee",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get fee.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting getting Credit convenience fee.");
  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/fee/${merchantName}/credit`,
      {
        body: JSON.stringify(request),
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
      logger.warn("Get Credit convenience fee resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed getting Credit convenience fee.");

    const result = await response.json();

    return {
      convenienceFee: result.convenienceFee,
      paymentMethod: result.paymentMethod,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error occurred getting Credit convenience fee", e, {
      baseAmount: request.baseAmount,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while getting Credit convenience fee",
    };
  }
}

export async function getAchFeeAsync(
  request: IAchFeeRequest,
  merchantName: string
): Promise<IAchFeeResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getAchFee",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get fee.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get ACH convenience fee.");
  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/fee/${merchantName}/ach`,
      {
        body: JSON.stringify(request),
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
      logger.warn("Get ACH convenience fee resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed getting ACH convenience fee.");

    const result = await response.json();

    return {
      bankInformation: result.bankInformation,
      convenienceFee: result.convenienceFee,
      paymentMethod: result.paymentMethod,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error occurred getting ACH convenience fee", e, {
      baseAmount: request.baseAmount,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while getting convenience fee",
    };
  }
}

export async function getSavedAccountFeeAsync(
  request: ISavedAccountFeeRequest,
  merchantName: string
): Promise<IBaseFeeResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getSavedAccountFee",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get fee.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting getting Saved Account convenience fee.");
  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/fee/${merchantName}/saved`,
      {
        body: JSON.stringify(request),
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
      logger.warn("Get Saved Account convenience fee resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed getting Saved Account convenience fee.");

    const result = await response.json();

    return {
      convenienceFee: result.convenienceFee,
      paymentMethod: result.paymentMethod,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error occurred getting Saved Account convenience fee", e, {
      baseAmount: request.baseAmount,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while getting Saved Account convenience fee",
    };
  }
}
