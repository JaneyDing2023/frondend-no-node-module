"use server";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { ClaimType } from "@/types/enums/ClaimType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { GetFileResult } from "@/types/Forms.types";
import { create } from "../../../logger";
import { manageFormsClaims } from "../[locale]/auth/RouteAuthorization";
import { getApiKey } from "./ApiKeyActions";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";
import { IGetFileResponse } from "./types/Forms.types";

export async function getPrePrintContractForm(
  merchantName: string,
  billType: string,
  paymentPlanType: PaymentPlanType
): Promise<GetFileResult> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const logger = create({
    method: "getPrePrintContractForm",
    merchantName: decodedMerchantName,
    billType,
    paymentPlanType,
    userName: profile?.userName,
  });

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageFormsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to view contract forms.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting Get Pre-Print Contract Form", { billType });

  const apiKey = await getApiKey();

  try {
    const response = await fetch(
      `${process.env.WEBAPI_URL}/api/forms/GetPrePrintContract?merchantName=${merchantName}`,
      {
        body: JSON.stringify({
          paymentPlanType: paymentPlanType,
          billType: billType,
          application: {
            id: 40,
            apiKey: apiKey.apiKey,
          },
        }),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.accessToken}`,
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred while fetching pre-print contract form.", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as IGetFileResponse;

    if (!result.isSuccessful) {
      const error = result.messages.join(", ");

      logger.warn("Error occurred while fetching pre-print contract form.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed Get Pre-Print Contract Form");
    return {
      isSuccessful: true,
      fileContent: result.fileContent,
    };
  } catch (e) {
    logger.error("Error getting Pre-Print Contract Form", e, {
      Merchant: merchantName,
      BillType: billType,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get Pre-Print Contract Form",
    };
  }
}

export async function getPaymentPlanContract(
  merchantName: string,
  planId: number
): Promise<GetFileResult> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const logger = create({
    method: "getPaymentPlanContract",
    merchantName: decodedMerchantName,
    planId,
    userName: profile?.userName,
  });

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageFormsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to view contract forms.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting Get Payment Plan Contract");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/scheduledpayment/${merchantName}/${planId}/contract`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred while fetching payment plan contract.", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as IGetFileResponse;

    if (!result.isSuccessful) {
      const error = result.messages.join(", ");

      logger.warn("Error occurred while fetching payment plan contract.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed Get Payment Plan Contract");
    return {
      isSuccessful: true,
      fileContent: result.fileContent,
    };
  } catch (e) {
    logger.error("Error getting Payment Plan Contract", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get Payment Plan Contract",
    };
  }
}
