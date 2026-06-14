"use server";

import {
  ICancelRefund,
  IPaymentReversal,
} from "@/components/Transaction/Reversal/TransactionReversal.types";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import {
  ReversalTypeResponse,
  TransactionDetailResponse,
  TransactionReversalResponse,
  TransactionSearchResponse,
} from "@/types/Transaction.types";
import { TransactionSearchParamKeys } from "@/types/searchParams/TransactionSearchParamKeys";
import { revalidateTag } from "next/cache";
import { v4 } from "uuid";
import { create } from "../../../logger";
import { ReceiptResponse } from "../../types/ReceiptResponse";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";
import {
  GetReversalTypeResponse,
  ITransactionDetail,
  ITransactionReversalResponse,
  ITransactionSearchResponse,
} from "./types/Transaction.types";

export async function getReceipt(
  merchantName: string,
  transactionId: number
): Promise<ReceiptResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getReceipt",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get receipt.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
      pdfContents: "",
    };
  }

  logger.info("Starting getReceipt", {
    merchantName: merchantName,
    transactionId: transactionId,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/receipt/${merchantName}/${transactionId}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
      }
    );
    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("getReceipt resulted in an error", { error });

      return {
        pdfContents: "",
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.arrayBuffer();
    const base64String = Buffer.from(result).toString("base64");

    logger.info("Completed getReceipt", { transactionId: transactionId });

    return {
      pdfContents: base64String,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error during getReceipt", e, {
      transactionId: transactionId,
    });

    return {
      pdfContents: "",
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to getReceipt",
    };
  }
}

export async function searchTransactions(
  merchantName: string,
  take: string,
  searchTerm?: string,
  nextPageToken?: string,
  previousPageToken?: string
): Promise<TransactionSearchResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const params = new URLSearchParams({
    nextPageToken: nextPageToken ?? "",
    previousPageToken: previousPageToken ?? "",
    pageSize: take,
    globalTransactionId: v4(),
  });
  const logger = create({
    method: "searchTransactions",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to search transactions.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
      nextPageToken: null,
      previousPageToken: null,
    };
  }

  if (searchTerm) {
    params.set("searchText", searchTerm);
  }

  logger.info("Starting searchTransactions", {
    merchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${
        process.env.TRANSACTION_SERVICE_BASE_URL
      }/transactionsearch/${merchantName}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`${merchantName}/transactionhistory`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Search for transactions resulted in an error", { error });

      return {
        isSuccessful: false,
        nextPageToken: null,
        previousPageToken: null,
        message: error,
      };
    }

    const result = (await response.json()) as ITransactionSearchResponse;

    logger.info("Completed searchTransactions", {
      merchantName: merchantName,
    });

    return {
      transactions: result.transactions.map((t) => ({
        ...t,
        transactionId: t.transaction_ID,
        transactionType: t.transactionType_ID,
        billsCount: t.billTransactions.length,
      })),
      nextPageToken: result.nextPageToken,
      previousPageToken: result.previousPageToken,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting transaction history", e, {
      searchParams: params.toString(),
    });

    return {
      isSuccessful: false,
      nextPageToken: null,
      previousPageToken: null,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to perform the search using the criteria supplied",
    };
  }
}

export async function advancedSearchTransactions(
  merchantName: string,
  searchParams: ReadonlyMap<TransactionSearchParamKeys, string>
): Promise<TransactionSearchResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const params = new URLSearchParams({
    billTypeName: searchParams.get("billTypeName") ?? "",
    globalTransactionId: v4(),
    id1: searchParams.get("id1") ?? "",
    id2: searchParams.get("id2") ?? "",
    id3: searchParams.get("id3") ?? "",
    id4: searchParams.get("id4") ?? "",
    payorLastName: searchParams.get("payorLastName") ?? "",
    maskedAccountNumber: searchParams.get("maskedAccountNumber") ?? "",
    amountMax: searchParams.get("amountMax") ?? "",
    amountMin: searchParams.get("amountMin") ?? "",
    nextPageToken: searchParams.get("nextPageToken") ?? "",
    previousPageToken: searchParams.get("previousPageToken") ?? "",
    pageSize: searchParams.get("pageSize") ?? "",
    transactionDate: searchParams.get("transactionDate") ?? "",
    transactionId: searchParams.get("transactionId") ?? "",
  });
  const logger = create({
    method: "advancedSearchTransactions",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to search transactions.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
      nextPageToken: null,
      previousPageToken: null,
    };
  }

  logger.info("Starting advancedSearchTransactions", {
    merchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${
        process.env.TRANSACTION_SERVICE_BASE_URL
      }/transactionsearch/advanced/${merchantName}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`${merchantName}/transactionhistory`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Search for transactions resulted in an error", { error });

      return {
        isSuccessful: false,
        nextPageToken: null,
        previousPageToken: null,
        message: error,
      };
    }

    const result = (await response.json()) as ITransactionSearchResponse;

    logger.info("Completed advancedSearchTransactions", {
      merchantName: merchantName,
    });

    return {
      transactions: result.transactions.map((t) => ({
        ...t,
        transactionId: t.transaction_ID,
        transactionType: t.transactionType_ID,
        billsCount: t.billTransactions.length,
      })),
      nextPageToken: result.nextPageToken,
      previousPageToken: result.previousPageToken,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting transaction history", e, {
      searchParams: params.toString(),
    });

    return {
      isSuccessful: false,
      nextPageToken: null,
      previousPageToken: null,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to perform the search using the criteria supplied",
    };
  }
}

export async function getTransactionDetail(
  merchantName: string,
  transactionId: string
): Promise<TransactionDetailResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const params = new URLSearchParams({
    globalTransactionId: v4(),
  });
  const logger = create({
    method: "getTransactionDetail",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get transaction detail.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting getTransactionDetail", {
    merchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${
        process.env.TRANSACTION_SERVICE_BASE_URL
      }/transactionsearch/${merchantName}/${transactionId}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`${merchantName}/transactionhistory/${transactionId}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Get transaction detail resulted in an error", { error });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as ITransactionDetail;

    logger.info("Completed getTransactionDetail", {
      merchantName: merchantName,
    });

    return {
      transaction: {
        ...result,
        transactionId: result.transaction_ID,
        originalTransactionId: result.originalTransaction_ID,
        transactionType: result.transactionType_ID,
        authorizations: result.authorizations.map((a) => ({
          ...a,
          gateway: a.gatewayID,
          authorizationType: a.authorizationTypeId,
          paymentMethod: a.paymentMethodId,
        })),
        billTransactions: result.billTransactions.map((b) => ({
          ...b,
          id1: b.iD1,
          id1Label: b.iD1Label,
          id2: b.iD2,
          id2Label: b.iD2Label,
          id3: b.iD3,
          id3Label: b.iD3Label,
          id4: b.iD4,
          id4Label: b.iD4Label,
        })),
        payor: {
          firstName: result.payorFirstName,
          middleName: result.payorMiddleName,
          lastName: result.payorLastName,
          emailAddress: result.payorEmailAddress,
          address: result.payorAddress,
          city: result.payorCity,
          state: result.payorState,
          country: result.payorCountry,
          postalCode: result.payorPostalCode,
          phoneNumber: result.payorPhoneNumber,
          phoneNumberRegionCode: result.payorPhoneNumberRegionCode,
        },
      },
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting the transaction's detail", e, {
      searchParams: params.toString(),
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to retrieve the transaction's detail",
    };
  }
}

export async function getReversalType(
  merchantName: string,
  transactionId: string
): Promise<ReversalTypeResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getReversalType",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get the reversal type.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get reversal type of transaction", {
    transactionId,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/reversal/${merchantName}/${transactionId}/reversaltype`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`transaction/${transactionId}/reversaltype`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting transaction reversal type resulted in an error", {
        transactionId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as GetReversalTypeResponse;

    logger.info("Completed getting transaction reversal type", {
      transactionId,
    });

    return {
      feeReversalType: result.feeReversalType,
      reversalType: result.reversalType,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting transaction reversal type", e, {
      transactionId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get the transaction reversal type",
    };
  }
}

export async function reverseTransaction(
  merchantName: string,
  reversal: IPaymentReversal
): Promise<TransactionReversalResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "reverseTransaction",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to reverse the transaction.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting transaction reversal", {
    transactionId: reversal.transactionId,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/reversal/${merchantName}`,
      {
        method: "POST",
        body: JSON.stringify({
          ...reversal,
          bills: reversal.bills.map((b) => ({
            ...b,
            amountToRefund: Number(b.amountToRefund),
          })),
          baseAmountToRefund: Number(
            reversal.baseAmountToRefund?.toFixed(2) ?? "0"
          ),
          expectedFeeAmountToRefund: Number(
            reversal.expectedFeeAmountToRefund?.toFixed(2) ?? "0"
          ),
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Transaction reversal resulted in an error", {
        transactionId: reversal.transactionId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as ITransactionReversalResponse;

    logger.info("Completed transaction reversal", {
      transactionId: reversal.transactionId,
      responseStatus: response.status,
    });

    return {
      transactionId: result.transactionId,
      failedTransactionId: result.failedTransactionId,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error reversing transaction", e, {
      transactionId: reversal.transactionId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to reverse the transaction.",
    };
  }
}

export async function cancelRefund(
  merchantName: string,
  cancellation: ICancelRefund
): Promise<TransactionReversalResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "cancelRefund",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to cancel refund.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting refund cancellation", {
    transactionId: cancellation.transactionId,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/reversal/${merchantName}/cancelrefund`,
      {
        method: "POST",
        body: JSON.stringify(cancellation),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Refund cancellation resulted in an error", {
        transactionId: cancellation.transactionId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as ITransactionReversalResponse;

    logger.info("Completed refund cancellation", {
      transactionId: cancellation.transactionId,
      responseStatus: response.status,
    });

    return {
      transactionId: result.transactionId,
      failedTransactionId: result.failedTransactionId,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error cancelling refund", e, {
      transactionId: cancellation.transactionId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to cancel the refund.",
    };
  }
}

export async function revalidateTransactionHistory(
  merchantName: string,
  transactionId: string
) {
  const { session } = await getApiAuthorizationDetails();

  if (!session) {
    return;
  }

  revalidateTag(`${merchantName}/transactionhistory`, "max");
  revalidateTag(`${merchantName}/transactionhistory/${transactionId}`, "max");
}
