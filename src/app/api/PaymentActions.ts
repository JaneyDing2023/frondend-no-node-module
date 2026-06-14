"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { MakeAchPaymentRequest } from "@/types/MakeAchPaymentRequest";
import { MakeCreditPaymentRequest } from "@/types/MakeCreditPaymentRequest";
import { MakeSavedAccountPaymentRequest } from "@/types/MakeSavedAccountPaymentRequest";
import { PaymentResponse } from "@/types/PaymentResponse";
import { revalidateTag } from "next/cache";
import { create } from "../../../logger";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";

export async function makeCreditPayment(
  request: MakeCreditPaymentRequest,
  merchantName: string
): Promise<PaymentResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "makeCreditPayment",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to make a credit payment.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting make credit payment");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/payment/${merchantName}/credit`,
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
      logger.warn("Error occurred making credit payment", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed make credit payment.");

    revalidateTag(`${merchantName}/bills`, "max");

    return await response.json();
  } catch (e) {
    logger.error("Error making credit payment", e, {
      merchantCustomerID: request.merchantCustomerID,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error ? e.message : "Error occurred making credit payment",
    };
  }
}

export async function makeAchPayment(
  request: MakeAchPaymentRequest,
  merchantName: string
): Promise<PaymentResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "makeAchPayment",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to make an ACH payment.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting make ACH payment");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/payment/${merchantName}/ACH`,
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
      logger.warn("Error occurred making ACH payment", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed make ACH payment.");

    revalidateTag(`${merchantName}/bills`, "max");

    return await response.json();
  } catch (e) {
    logger.error("Error making ACH payment", e, {
      merchantCustomerID: request.merchantCustomerID,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error ? e.message : "Error occurred making ACH payment",
    };
  }
}

export async function makeSavedAccountPayment(
  request: MakeSavedAccountPaymentRequest,
  merchantName: string
): Promise<PaymentResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "makeSavedAccountPayment",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn(
      "User is not authorized to make a payment with a saved account."
    );

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting make Saved Account payment");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/payment/${merchantName}/saved`,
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
      logger.warn("Error occurred making Saved Account payment", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed make Saved Account payment.");

    revalidateTag(`${merchantName}/bills`, "max");

    return await response.json();
  } catch (e) {
    logger.error("Error making Saved Account payment", e, {
      merchantCustomerID: request.merchantCustomerID,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred making Saved Account payment",
    };
  }
}
