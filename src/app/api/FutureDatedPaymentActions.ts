"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import {
  FutureDatedTransactionHistoryResponse,
  FutureDatedTransactionResponse,
  FutureDatedTransactionSearchResponse,
  IFutureDatedTransaction,
  IFutureDatedTransactionSearchDetail,
  IUpdateFutureDatedTransactionRequest,
} from "@/types/FutureDatedTransaction.types";
import { FutureDatedTransactionSearchParamKeys } from "@/types/searchParams/FutureDatedTransactionSearchParamKeys";
import { endOfDay } from "date-fns";
import { revalidateTag } from "next/cache";
import { multiply, subtract } from "ramda";
import { create } from "../../../logger";
import { getServerAuthSession } from "../[locale]/auth/configuration";
import { processErrorResponse } from "./ResponseHelpers";
import {
  IFutureDatedTransactionHistoryResponse,
  IFutureDatedTransactionResponse,
  IFutureDatedTransactionSearchResult,
} from "./types/FutureDatedTransaction.types";

const futureDatedTransactionsApiUrl = `${process.env.ODATA_SERVICE_BASE_URL}/FutureDatedTransactions`;

export async function searchFutureDatedTransactions(
  merchantName: string,
  take: string,
  skip: string,
  searchTerm: string = ""
): Promise<FutureDatedTransactionSearchResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger(
    "searchFutureDatedTransactions",
    merchantName,
    session
  );
  const filters = buildSimpleFilters(merchantName, searchTerm);
  const odataTokens = buildOdataTokens(take, skip, filters);

  if (!session) {
    logger.warn("User is not authorized to search future dated transactions.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting search for futured dated transactions");

  try {
    const response = await fetch(
      `${futureDatedTransactionsApiUrl}?${odataTokens.join("&")}`,
      {
        headers: {
          UserId: profile?.userId.toString() || "0",
        },
        next: {
          tags: [`futureDatedTransactions`],
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred searching futured dated transactions", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed search for futured dated transactions.");
    const results =
      (await response.json()) as IFutureDatedTransactionSearchResult;

    return {
      isSuccessful: true,
      totalCount: results["@odata.count"],
      transactions: mapSearchResults(results.value),
    };
  } catch (e) {
    logger.error("Error retrieving futured dated transactions", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred retrieving futured dated transactions.",
    };
  }
}

export async function advancedSearchFutureDatedTransactions(
  merchantName: string,
  searchParams: ReadonlyMap<FutureDatedTransactionSearchParamKeys, string>
): Promise<FutureDatedTransactionSearchResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger(
    "advancedSearchFutureDatedTransactions",
    merchantName,
    session
  );
  const filters = buildAdvancedFilters(merchantName, searchParams);
  const odataTokens = buildOdataTokens(
    searchParams.get("pageSize") ?? "10",
    searchParams.get("page") ?? "1",
    filters
  );

  if (!session) {
    logger.warn("User is not authorized to search future dated transactions.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting search for futured dated transactions");

  try {
    const response = await fetch(
      `${futureDatedTransactionsApiUrl}?${odataTokens.join("&")}`,
      {
        headers: {
          UserId: profile?.userId.toString() || "0",
        },
        next: {
          tags: [`futureDatedTransactions`],
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred searching for futured dated transactions", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed searching futured dated transactions.");
    const results =
      (await response.json()) as IFutureDatedTransactionSearchResult;

    return {
      isSuccessful: true,
      totalCount: results["@odata.count"],
      transactions: mapSearchResults(results.value),
    };
  } catch (e) {
    logger.error("Error retrieving futured dated transactions", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred retrieving futured dated transactions.",
    };
  }
}

export async function getFutureDatedTransactionById(
  merchantName: string,
  futureDatedTransactionId: string
): Promise<FutureDatedTransactionResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger(
    "getFutureDatedTransactionById",
    merchantName,
    session
  );

  if (!session) {
    logger.warn("User is not authorized to get a future dated transaction.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting retrieval of futured dated transaction by ID", {
    futureDatedTransactionId,
  });

  try {
    const response = await fetch(
      `${futureDatedTransactionsApiUrl}(${futureDatedTransactionId})?$expand=FutureDatedBillTransactions($expand=BillType($select=Name),BillTypeVersion($select=AmountLabel,Identifier1Label,Identifier2Label,Identifier3Label,Identifier4Label,AmountIsDropDown,AmountSelectionList);$select=ID1,ID2,ID3,ID4,Amount,FutureDatedBillTransaction_ID),AccountToken($select=PaymentMethod,ExpirationMonth,ExpirationYear,Last4,ACHAccountType,ACHDepositType),User($select=UserName)&$select=FutureDatedTransaction_ID, Application_ID,CreatedByUser_ID,UpdatedByUser_ID,TransactionDateUTC,Amount,FeeAmount,PayorEmailAddress,PayorPhoneNumber,PayorFirstName,PayorMiddleName,PayorLastName,PayorAddress,PayorCity,PayorState,PayorCountry,PayorPostalCode,IsSuccessful,Attempts,Transaction_ID,Errors,CreateDateUTC,UpdateDateUTC,PayorBusinessName,IsCancelled,TransactionType,PayorPhoneNumberRegionCode`,
      {
        headers: {
          UserId: profile?.userId.toString() || "0",
        },
        next: {
          tags: [`futureDatedTransaction-${futureDatedTransactionId}`],
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred retrieving futured dated transaction by ID", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed retrieval of futured dated transaction by ID.");
    const results = (await response.json()) as IFutureDatedTransactionResponse;

    return {
      isSuccessful: true,
      transaction: mapDetails(results),
    };
  } catch (e) {
    logger.error("Error retrieving futured dated transaction by ID", e);
    return {
      isSuccessful: false,
      message: "Error retrieving futured dated transaction by ID",
    };
  }
}

export async function getFutureDatedTransactionHistoryById(
  merchantName: string,
  futureDatedTransactionId: string
): Promise<FutureDatedTransactionHistoryResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger(
    "getFutureDatedTransactionHistoryById",
    merchantName,
    session
  );

  if (!session) {
    logger.warn(
      "User is not authorized to get a future dated transaction's history."
    );

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting retrieval of futured dated transaction history by ID", {
    futureDatedTransactionId,
  });

  try {
    const response = await fetch(
      `${futureDatedTransactionsApiUrl}(${futureDatedTransactionId})?$expand=FutureDatedTransactionHistories($expand=User($select=UserName);$select=FutureDatedTransactionHistory_ID,ActionDateTimeUtc,ActionDescription,PreviousValue,NewValue;$orderby=ActionDateTimeUtc desc)&$select=FutureDatedTransaction_ID`,
      {
        headers: {
          UserId: profile?.userId.toString() || "0",
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn(
        "Error occurred retrieving futured dated transaction history by ID",
        {
          error,
        }
      );
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info(
      "Completed retrieval of futured dated transaction history by ID."
    );
    const results =
      (await response.json()) as IFutureDatedTransactionHistoryResponse;

    return {
      isSuccessful: true,
      futureDatedTransactionId: results.FutureDatedTransaction_ID,
      history: results.FutureDatedTransactionHistories.map((history) => ({
        id: history.FutureDatedTransactionHistory_ID,
        actionDateTimeUtc: history.ActionDateTimeUTC,
        actionDescription: history.ActionDescription,
        previousValue: history.PreviousValue ?? "",
        newValue: history.NewValue ?? "",
        userName: history.User?.UserName || "Unknown",
      })),
    };
  } catch (e) {
    logger.error("Error retrieving futured dated transaction history by ID", e);
    return {
      isSuccessful: false,
      message: "Error retrieving futured dated transaction history by ID",
    };
  }
}

export async function updateFutureDatedTransaction(
  futureDatedTransactionId: number,
  merchantName: string,
  request: IUpdateFutureDatedTransactionRequest
) {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger(
    "updateFutureDatedTransaction",
    merchantName,
    session
  );

  if (!session) {
    logger.warn("User is not authorized to update a future dated transaction.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting update of futured dated transaction", {
    futureDatedTransactionId,
  });

  const req = {
    ...request,
    UpdatedByUser_ID: profile?.userId || 0,
    UpdateDateUTC: new Date().toISOString(),
  };
  try {
    const response = await fetch(
      `${futureDatedTransactionsApiUrl}(${futureDatedTransactionId})`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          UserId: profile?.userId.toString() || "0",
        },
        method: "PATCH",
        body: JSON.stringify(req),
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred updating futured dated transaction", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    revalidateTag(`futureDatedTransaction-${futureDatedTransactionId}`, "max");
    revalidateTag(`futureDatedTransactions`, "max");

    logger.info("Completed updating futured dated transaction.");
    return { isSuccessful: true };
  } catch (e) {
    logger.error("Error updating futured dated transaction", e);
    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error updating futured dated transaction",
    };
  }
}

export async function deleteFutureDatedTransaction(
  futureDatedTransactionId: string,
  merchantName: string
) {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger(
    "deleteFutureDatedTransaction",
    merchantName,
    session
  );

  if (!session) {
    logger.warn("User is not authorized to delete a future dated transaction.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting deletion of futured dated transaction", {
    futureDatedTransactionId,
  });

  try {
    const response = await fetch(
      `${futureDatedTransactionsApiUrl}(${futureDatedTransactionId})`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          UserId: profile?.userId.toString() || "0",
        },
        method: "PATCH",
        body: JSON.stringify({
          IsCancelled: true,
          UpdateDateUTC: new Date().toISOString(),
          UpdatedByUser_ID: profile?.userId || 0,
        }),
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Error occurred deleting futured dated transaction", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    revalidateTag(`futureDatedTransaction-${futureDatedTransactionId}`, "max");
    revalidateTag(`futureDatedTransactions`, "max");

    logger.info("Completed deletion of futured dated transaction.");
    return { isSuccessful: true };
  } catch (e) {
    logger.error("Error deleting futured dated transaction", e);
    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error deleting futured dated transaction",
    };
  }
}

function buildSimpleFilters(merchantName: string, searchTerm: string) {
  const filters: string[] = [`Merchant/Name eq '${merchantName}'`];

  if (searchTerm) {
    const subFilter = [`contains(PayorLastName, '${searchTerm}')`];

    if (!isNaN(Number(searchTerm))) {
      subFilter.push(`FutureDatedTransaction_ID eq ${searchTerm}`);
    }

    filters.push(
      subFilter.length === 1 ? subFilter[0] : `(${subFilter.join(" or ")})`
    );
  }

  return filters;
}

function buildAdvancedFilters(
  merchantName: string,
  searchParams: ReadonlyMap<FutureDatedTransactionSearchParamKeys, string>
): string[] {
  const id = searchParams.get("id") ?? "";
  const billTypeName = searchParams.get("billTypeName") ?? "";
  const id1 = searchParams.get("id1") ?? "";
  const id2 = searchParams.get("id2") ?? "";
  const id3 = searchParams.get("id3") ?? "";
  const id4 = searchParams.get("id4") ?? "";
  const payorLastName = searchParams.get("payorLastName") ?? "";
  const amountMax = searchParams.get("amountMax") ?? "";
  const amountMin = searchParams.get("amountMin") ?? "";
  const transactionDate = searchParams.get("transactionDate") ?? "";
  const accountNumber = searchParams.get("accountNumber") ?? "";
  const filters: string[] = [`Merchant/Name eq '${merchantName}'`];

  if (billTypeName) {
    filters.push(
      `FutureDatedBillTransactions/any(b: b/BillType/Name eq '${billTypeName}')`
    );
  }

  if (id1) {
    filters.push(
      `FutureDatedBillTransactions/any(b: contains(b/ID1, '${id1}'))`
    );
  }

  if (id2) {
    filters.push(
      `FutureDatedBillTransactions/any(b: contains(b/ID2, '${id2}'))`
    );
  }

  if (id3) {
    filters.push(
      `FutureDatedBillTransactions/any(b: contains(b/ID3, '${id3}'))`
    );
  }

  if (id4) {
    filters.push(
      `FutureDatedBillTransactions/any(b: contains(b/ID4, '${id4}'))`
    );
  }

  if (payorLastName) {
    filters.push(`contains(PayorLastName, '${payorLastName}')`);
  }

  if (amountMax) {
    filters.push(`Amount le ${amountMax}`);
  }

  if (amountMin) {
    filters.push(`Amount ge ${amountMin}`);
  }

  if (accountNumber) {
    filters.push(`AccountToken/Last4 eq '${accountNumber}'`);
  }

  if (transactionDate) {
    filters.push(
      `TransactionDateUTC ge ${new Date(transactionDate).toISOString()} and TransactionDateUTC le ${endOfDay(new Date(`${transactionDate}T12:00:00Z`)).toISOString()}`
    );
  }

  if (id) {
    filters.push(`FutureDatedTransaction_ID eq ${id}`);
  }

  return filters;
}

function buildOdataTokens(
  take: string,
  skip: string,
  filters: string[]
): string[] {
  return [
    "$expand=FutureDatedBillTransactions($count=true;$top=0)",
    `$top=${take}`,
    `$skip=${multiply(Number(take), subtract(Number(skip), 1))}`,
    "$select=FutureDatedTransaction_ID,Application_ID,TransactionDateUTC,Amount,FeeAmount,PayorFirstName,PayorMiddleName,PayorLastName,IsSuccessful,Attempts,Transaction_ID,Errors,CreateDateUTC,UpdateDateUTC,IsCancelled,TransactionType",
    "$count=true",
    `$filter=${filters.join(" and ")}`,
    "$orderby=TransactionDateUTC desc",
  ];
}

function mapSearchResults(
  transactions: IFutureDatedTransactionSearchResult["value"]
): IFutureDatedTransactionSearchDetail[] {
  return transactions.map((r) => ({
    futureDatedTransactionId: r.FutureDatedTransaction_ID,
    application: r.Application_ID,
    transactionDateUtc: r.TransactionDateUTC,
    amount: r.Amount,
    feeAmount: r.FeeAmount,
    firstName: r.PayorFirstName,
    middleName: r.PayorMiddleName,
    lastName: r.PayorLastName,
    isSuccessful: r.IsSuccessful,
    attempts: r.Attempts,
    isCancelled: r.IsCancelled,
    transactionType: r.TransactionType,
    billCount: r["FutureDatedBillTransactions@odata.count"],
  }));
}

function mapDetails(
  json: IFutureDatedTransactionResponse
): IFutureDatedTransaction {
  return {
    amount: json.Amount,
    application: json.Application_ID,
    attempts: json.Attempts,
    createdBy: json.User?.UserName ?? "",
    createdDateUtc: json.CreateDateUTC,
    errors: json.Errors,
    feeAmount: json.FeeAmount,
    futureDatedTransactionId: json.FutureDatedTransaction_ID,
    isCancelled: json.IsCancelled,
    isSuccessful: json.IsSuccessful,
    transactionDateUtc: json.TransactionDateUTC,
    transactionId: json.Transaction_ID,
    transactionType: json.TransactionType,
    updateDateUtc: json.UpdateDateUTC,
    bills: json.FutureDatedBillTransactions.map((bill) => ({
      id: bill.FutureDatedBillTransaction_ID,
      billTypeName: bill.BillType.Name,
      id1: bill.ID1,
      id1Label: bill.BillTypeVersion.Identifier1Label,
      id2: bill.ID2,
      id2Label: bill.BillTypeVersion.Identifier2Label,
      id3: bill.ID3,
      id3Label: bill.BillTypeVersion.Identifier3Label,
      id4: bill.ID4,
      id4Label: bill.BillTypeVersion.Identifier4Label,
      amount: bill.Amount,
      amountLabel: bill.BillTypeVersion.AmountLabel,
      amountIsDropDown: bill.BillTypeVersion.AmountIsDropDown,
      amountSelectionList: bill.BillTypeVersion.AmountSelectionList,
      netAmount: bill.Amount,
    })),
    account: {
      accountLastFour: json.AccountToken.Last4,
      achAccountType: json.AccountToken.ACHAccountType,
      achDepositType: json.AccountToken.ACHDepositType,
      expirationMonth: json.AccountToken.ExpirationMonth,
      expirationYear: json.AccountToken.ExpirationYear,
      paymentMethod:
        PaymentMethod[
          json.AccountToken.PaymentMethod as keyof typeof PaymentMethod
        ],
    },
    payor: {
      address: json.PayorAddress ?? "",
      business: json.PayorBusinessName ?? "",
      city: json.PayorCity ?? "",
      country: json.PayorCountry ?? "",
      emailAddress: json.PayorEmailAddress,
      firstName: json.PayorFirstName,
      lastName: json.PayorLastName,
      middleName: json.PayorMiddleName,
      phoneNumber: json.PayorPhoneNumber,
      phoneNumberRegionCode: json.PayorPhoneNumberRegionCode,
      postalCode: json.PayorPostalCode ?? "",
      state: json.PayorState ?? "",
    },
  };
}

function createLogger(
  method: string,
  merchantName: string,
  session: Awaited<ReturnType<typeof getServerAuthSession>>
) {
  return create({
    method,
    merchantName,
    userName: session?.user?.userName,
  });
}
