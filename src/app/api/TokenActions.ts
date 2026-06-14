"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { AccountType } from "@/types/enums/AccountType";
import { Application } from "@/types/enums/Application";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import {
  GetAccountTokenByIdResponse,
  TokenizationResponse,
} from "@/types/TokenAction.types";
import { TokenizationRequest } from "@/types/Tokenization.types";
import { v4 } from "uuid";
import { create } from "../../../logger";
import { getServerAuthSession } from "../[locale]/auth/configuration";
import { getApiKey } from "./ApiKeyActions";
import { processErrorResponse } from "./ResponseHelpers";
import { IAccountToken } from "./types/Token.types";

export async function tokenizePaymentMethod(
  tokenRequest: TokenizationRequest,
  merchantName: string
): Promise<TokenizationResponse> {
  const session = await getServerAuthSession();
  const logger = create({
    method: "tokenizePaymentMethod",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to tokenize payment method.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting payment method tokenization.");

  const apiKey = await getApiKey();

  const request = {
    application: {
      id: Application.VirtualTerminal,
      apiKey: apiKey.apiKey,
      // passing in a guid for guid makes bdms look for a securepay payment, and returns an error since it will not be found.
      guid: "vtplus",
    },
    payment: tokenRequest,
  };

  try {
    const response = await fetch(
      `${process.env.WEBAPI_URL}/api/token?merchantName=${merchantName}&language=1`,
      {
        body: JSON.stringify(request),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred while tokenizing payment method.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    if (!result.isSuccessful) {
      const message = result.messages?.join(", ") || "";
      logger.warn("Error occurred while tokenizing payment method.", {
        apiMessage: message,
      });
      return {
        isSuccessful: false,
        message:
          message || "An error has occurred trying to tokenize payment method",
      };
    }

    logger.info("Completed payment method tokenization.");

    return {
      isSuccessful: true,
      tokenId: result.accountTokenId,
      paymentMethod: result.paymentMethod,
    };
  } catch (e) {
    logger.error("Error occurred while tokenizing payment method.", e, {
      merchantName,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to tokenize payment method",
    };
  }
}

export async function getAccountTokenById(
  merchantName: string,
  accountTokenId: number
): Promise<GetAccountTokenByIdResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "getAccountTokenById",
    merchantName,
    accountTokenId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get an account token.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting retrieval of account token by ID", {
    accountTokenId,
  });

  try {
    const response = await fetch(
      `${process.env.ODATA_SERVICE_BASE_URL}/AccountTokens(${accountTokenId})?$select=AccountToken_ID,PaymentMethod,Token,ExpirationMonth,ExpirationYear,Last4,ACHAccountType,ACHDepositType,CustomerNameOnAccount,CustomerFirstName,CustomerMiddleName,CustomerLastName,CustomerAddress,CustomerCity,CustomerState,CustomerZip,CustomerCountry,CustomerPhone,CustomerPhoneRegionCode,CustomerEmailAddress,ACHStandardEntryClass,CustomerBusinessName`,
      {
        headers: {
          UserId: profile?.userId.toString() || "0",
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred retrieving account token by ID", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed retrieval of account token by ID.");
    const results = (await response.json()) as IAccountToken;

    return {
      isSuccessful: true,
      accountToken: {
        accountNumber: results.Last4,
        cardNumber: results.Last4,
        expirationDate: `${parseInt(results.ExpirationMonth, 10)}/${parseInt(results.ExpirationYear, 10)}`,
        isDefault: false,
        token: results.Token,
        accountType: mapAccountType(
          results.ACHAccountType,
          results.ACHDepositType
        ),
        achAccountType: results.ACHAccountType,
        achDepositType: results.ACHDepositType,
        nameOnAccount: results.CustomerNameOnAccount,
        firstName: results.CustomerFirstName,
        middleName: results.CustomerMiddleName,
        lastName: results.CustomerLastName,
        address: results.CustomerAddress,
        city: results.CustomerCity,
        state: results.CustomerState,
        postal: results.CustomerZip,
        country: results.CustomerCountry,
        phone: results.CustomerPhone,
        phoneCountry: results.CustomerPhoneRegionCode,
        email: results.CustomerEmailAddress,
        achStandardEntryClass: results.ACHStandardEntryClass,
        business: results.CustomerBusinessName,
        nickname: v4(),
        routingNumber: "",
        paymentMethod: mapPaymentMethod(results.PaymentMethod),
        tokenPaymentMethod:
          results.PaymentMethod === "ACH"
            ? TokenPaymentMethod.ACH
            : TokenPaymentMethod.Credit,
      },
    };
  } catch (e) {
    logger.error("Error retrieving account token by ID", e);
    return {
      isSuccessful: false,
      message: "Error retrieving account token",
    };
  }
}

function mapAccountType(
  achAccountType: string,
  achDepositType: string
): AccountType {
  if (achAccountType === "P") {
    return achDepositType === "C"
      ? AccountType.PersonalChecking
      : AccountType.PersonalSavings;
  } else if (achAccountType === "B") {
    return achDepositType === "C"
      ? AccountType.BusinessChecking
      : AccountType.BusinessSavings;
  }

  return AccountType.Credit;
}

function mapPaymentMethod(paymentMethod: string): PaymentMethod {
  switch (paymentMethod.toLowerCase()) {
    case "ach":
    case "echeck":
      return PaymentMethod.ACH;
    case "visacredit":
      return PaymentMethod.VISACredit;
    case "mastercardcredit":
      return PaymentMethod.MastercardCredit;
    case "americanexpresscredit":
      return PaymentMethod.AmericanExpressCredit;
    case "discovercredit":
      return PaymentMethod.DiscoverCredit;
    case "visadebit":
      return PaymentMethod.VisaDebit;
    case "mastercarddebit":
      return PaymentMethod.MastercardDebit;
    case "americanexpressdebit":
      return PaymentMethod.AmericanExpressDebit;
    case "discoverdebit":
      return PaymentMethod.DiscoverDebit;
    case "gsb":
      return PaymentMethod.GSB;
    case "jcb":
      return PaymentMethod.JCB;
    default:
      return PaymentMethod.Unassigned;
  }
}
