"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { BillStatus, IBill, IMerchantBill } from "@/types/Bill.types";
import { BillImageResponse } from "@/types/BillImageResponse";
import { IBillInsertRequest } from "@/types/BillInsert.types";
import {
  BillInsertResponse,
  BillUpdateResponse,
  GetBillResponse,
  GetMerchantBillResponse,
} from "@/types/BillResponse";
import { BillSearchResponse } from "@/types/BillSearchResponse";
import { IBillUpdateRequest } from "@/types/BillUpdate.types";
import { ClaimType } from "@/types/enums/ClaimType";
import { Timezone } from "@/types/enums/Timezone";
import { IBaseResponse } from "@/types/IBaseResponse";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { format, parse } from "date-fns";
import { revalidateTag } from "next/cache";
import { compose, flip, isEmpty, max, multiply, not, subtract } from "ramda";
import { v4 } from "uuid";
import { create } from "../../../logger";
import { manageBillsClaims } from "../[locale]/auth/RouteAuthorization";
import {
  getCustomerByMerchantCustomerId,
  insertCustomer,
} from "./CustomerActions";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";

export async function getBillById(
  merchant: string,
  billId: string
): Promise<GetBillResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "getBillById",
    merchant,
    userName: profile?.userName,
  });

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageBillsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to get bill details", {
      billId,
    });

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  const merchantName = decodeURIComponent(merchant);
  logger.info("Starting get bill by id", {
    decodedMerchantName: merchantName,
    billId: billId,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/bills/bills/${merchantName}/${billId}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
        },
        next: {
          tags: [`${merchant}/bills/${billId}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting bill by id resulted in an error", {
        merchantName,
        billId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    const bill: IBill = {
      ...result,
      isTaxExempt: result?.isTaxExempt
        ? "TAXEXEMPT"
        : result?.isTaxExempt !== null
          ? "SALESTAX"
          : undefined,
      dueDate: result?.dueDate ? format(result?.dueDate, "MM-dd-yyyy") : "",
    };

    logger.info("Completed get bill by id", { result });

    return {
      bill: bill,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting bill by id", e, {
      Merchant: merchant,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get bill by id",
    };
  }
}

export async function getMerchantBill(
  merchant: string,
  billId: string
): Promise<GetMerchantBillResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "getMerchantBill",
    merchant,
    userName: profile?.userName,
  });

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageBillsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to get bill details", {
      billId,
    });

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  const merchantName = decodeURIComponent(merchant);
  logger.info("Starting get merchant bill by id", {
    decodedMerchantName: merchantName,
    billId: billId,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/bills/bills/${merchantName}/${billId}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
        },
        next: {
          tags: [`${merchant}/bills/${billId}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.error("Getting merchant bill by id resulted in an error", {
        merchantName,
        billId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    if (result.merchantCustomerId) {
      const customer = await getCustomerByMerchantCustomerId(
        merchant,
        result.merchantCustomerId
      );

      if (customer.isSuccessful) {
        result.customer = customer.customer;
      } else {
        logger.error("Error retrieving associated customer of the bill", {
          billId,
          merchantCustomerId: result.merchantCustomerId,
          error: customer.message,
        });

        return {
          isSuccessful: false,
          message:
            customer.message ||
            "There was an error retrieving the associated customer.",
        };
      }
    } else {
      result.customer = null;
    }

    const bill: IMerchantBill = {
      ...result,
      isTaxExempt: result?.isTaxExempt
        ? "TAXEXEMPT"
        : result?.isTaxExempt !== null
          ? "SALESTAX"
          : undefined,
      dueDate: result?.dueDate ? format(result?.dueDate, "MM-dd-yyyy") : "",
      amount: result?.amount.toFixed(2) ?? 0,
      requiredAmount: result?.requiredAmount.toFixed(2) ?? 0,
    };

    logger.info("Completed get bill by id", { result });

    return {
      bill: bill,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting bill by id", e, {
      Merchant: merchant,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get bill by id",
    };
  }
}

export async function getBillsSearch(
  searchTerm: string,
  take: string,
  skip: string,
  merchantName: string,
  timezone: Timezone
): Promise<BillSearchResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const adjustedPageNumber = compose(
    multiply(Number(take)),
    max<number>(0),
    flip(subtract)(1)
  )(Number(skip) ?? 0);
  const params = new URLSearchParams({
    search: encodeURIComponent(searchTerm ?? ""),
    skip: adjustedPageNumber.toString(),
    take: take,
    globalTransactionId: v4(),
    timezone: timezone.toString(),
  });
  const logger = create({
    method: "getBillsSearch",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to perform bill search");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting search for bills", {
    searchParams: params.toString(),
  });

  try {
    const response = await fetch(
      `${
        process.env.SERVICE_BASE_URL
      }/bills/bills/${merchantName}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`${merchantName}/bills`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Search for bills resulted in an error", { error });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed bills search", {
      totalCount: result.totalResultsCount,
    });

    return {
      items: result.results,
      isSuccessful: true,
      totalCount: result.totalResultsCount,
    };
  } catch (e) {
    logger.error("Error getting bills", e, {
      searchParams: params.toString(),
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to perform the search using the criteria supplied",
    };
  }
}

export async function getBillsAdvancedSearch(
  searchParams: ReadonlyMap<BillSearchParamKeys, string>,
  merchantName: string,
  timezone: Timezone
): Promise<BillSearchResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const adjustedPageNumber = compose(
    multiply(Number(searchParams.get("pageSize") ?? "5")),
    max<number>(0),
    flip(subtract)(1)
  )(Number(searchParams.get("page")) ?? 0);
  const params = new URLSearchParams({
    billType: searchParams.get("billType") ?? "",
    endDueDate: searchParams.get("dueDateMax") ?? "",
    isActive: "true",
    globalTransactionId: v4(),
    id1: searchParams.get("id1") ?? "",
    id2: searchParams.get("id2") ?? "",
    id3: searchParams.get("id3") ?? "",
    id4: searchParams.get("id4") ?? "",
    includePaidBills: searchParams.get("includePaidBills") ?? "",
    obligorLastName: searchParams.get("lastName") ?? "",
    requiredAmountMax: searchParams.get("amountMax") ?? "",
    requiredAmountMin: searchParams.get("amountMin") ?? "",
    skip: adjustedPageNumber.toString(),
    startDueDate: searchParams.get("dueDateMin") ?? "",
    take: searchParams.get("pageSize") ?? "",
    timezone: timezone.toString(),
  });
  const logger = create({
    method: "getBillsAdvancedSearch",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to perform bill search");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting advanced search for bills", {
    searchParams: params.toString(),
  });

  try {
    const response = await fetch(
      `${
        process.env.SERVICE_BASE_URL
      }/bills/bills/advanced/${merchantName}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`${merchantName}/bills`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Advanced search for bills resulted in an error", { error });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed advanced bills search", {
      totalCount: result.totalResultsCount,
    });

    return {
      items: result.results,
      isSuccessful: true,
      totalCount: result.totalResultsCount,
    };
  } catch (e) {
    logger.error("Error getting bills from advanced search", e, {
      searchParams: params.toString(),
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to perform the search using the criteria supplied",
    };
  }
}

/**
 * Updates an existing bill and creates a customer profile if customer does not exist
 *
 * @param merchantName - the merchant's name (not FriendlyName)
 * @param bill - the bill data
 * @returns - returns a promise of type IBaseResponse
 */
export async function updateBill(
  merchantName: string,
  bill: IMerchantBill
): Promise<BillUpdateResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "updateBill",
    merchantName,
    userName: profile?.userName,
  });
  let customerId: number = 0;

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageBillsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to update bill details", {
      billId: bill.billId,
    });

    return {
      isSuccessful: false,
      billErrorMessage: "Not Authorized",
    };
  }

  if (
    bill.customer &&
    not(isEmpty(bill.customer)) &&
    !bill.customer.customerId
  ) {
    const customerResponse = await insertCustomer(bill.customer, merchantName);

    if (!customerResponse.isSuccessful) {
      return {
        isSuccessful: false,
        customerErrorMessage:
          customerResponse.message ||
          "There was an error creating the customer profile.",
      };
    }

    customerId = customerResponse.customerId ?? 0;
  }

  const taxExempt =
    bill.isTaxExempt === "SALESTAX"
      ? false
      : bill.isTaxExempt === "TAXEXEMPT"
        ? true
        : undefined;

  const request: IBillUpdateRequest = {
    user: {
      userName: profile?.userName,
    },
    bill: {
      billId: bill.billId,
      billTypeId: bill.billTypeId as string,
      billStatus: bill.billStatus ?? BillStatus.Unpaid,
      requiredAmount: bill.customAmount ?? bill.amount,
      dueDateUtc: bill.dueDate
        ? parse(bill.dueDate, "MM-dd-yyyy", new Date()).toISOString()
        : null,
      id1: bill.id1,
      id2: bill.id2,
      id3: bill.id3,
      id4: bill.id4,
      obligorFirstName: bill.customer?.firstName || "",
      obligorLastName: bill.customer?.lastName || "",
      obligorAddress: bill.customer?.address || "",
      obligorCity: bill.customer?.city || "",
      obligorCountry: bill.customer?.country || "",
      obligorPostalCode: bill.customer?.postal || "",
      obligorState: bill.customer?.state || "",
      emailAddress: bill.customer?.email || "",
      phoneNumber: bill.customer?.mobilePhone || bill.customer?.phone || "",
      merchantCustomerId: bill.customer?.merchantCustomerId || "",
      isTaxExempt: taxExempt,
      purchaseOrder: bill.purchaseOrder,
      taxAmount: bill.taxAmount,
    },
  };

  logger.info("Starting bill update", {
    request: request,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/bills/bills/${merchantName}/${bill.billId}`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
        },
        method: "PUT",
        body: JSON.stringify(request),
      }
    );

    if (!response.ok) {
      const error =
        (await processErrorResponse(response)) ||
        "An unknown error has occurred while attempting to update the bill.";

      logger.warn("Updating bill resulted in an error", {
        error,
        status: response.status,
      });

      return {
        isSuccessful: false,
        billErrorMessage: error,
      };
    }

    logger.info("Completed updating bill", { billId: bill.billId });

    revalidateTag(`${merchantName}/bills`, "max");
    revalidateTag(`${merchantName}/bills/${bill.billId}`, "max");

    return {
      isSuccessful: true,
      customerId: customerId,
    };
  } catch (e) {
    logger.error("Error updating bill", e, {
      request,
    });

    return {
      isSuccessful: false,
      billErrorMessage:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to update the bill.",
    };
  }
}

export async function revalidateBill(merchantName: string, billId: number) {
  const { session } = await getApiAuthorizationDetails();

  if (!session) {
    return;
  }

  revalidateTag(`${merchantName}/bills/${billId}`, "max");
}

/**
 * Inserts a bill via the BillService
 *
 * @param merchantName - the merchant's name (not FriendlyName)
 * @param bill - the bill data
 * @param customer - the customer data if a customer is tied to the bill being inserted.
 * @returns - returns a promise of type IBillInsertResponse
 */
export async function insertBill(
  merchantName: string,
  bill: IMerchantBill
): Promise<BillInsertResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "insertBill",
    merchantName,
    userName: profile?.userName,
  });
  let customerId: number = 0;

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageBillsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to insert bill details", {
      billId: bill.billId,
    });

    return {
      isSuccessful: false,
      billErrorMessage: "Not Authorized",
    };
  }
  if (
    bill.customer &&
    not(isEmpty(bill.customer)) &&
    !bill.customer.customerId
  ) {
    const customerResponse = await insertCustomer(bill.customer, merchantName);

    if (!customerResponse.isSuccessful) {
      return {
        isSuccessful: false,
        customerErrorMessage:
          customerResponse.message ||
          "There was an error creating the customer profile.",
      };
    }

    customerId = customerResponse.customerId ?? 0;
  }

  const request: IBillInsertRequest = {
    user: {
      userName: profile?.userName,
    },
    bill: {
      billTypeId: bill.billTypeId as string,
      requiredAmount: bill.customAmount ?? bill.amount,
      dueDateUtc: bill.dueDate
        ? parse(bill.dueDate, "MM-dd-yyyy", new Date()).toISOString()
        : null,
      id1: bill.id1,
      id2: bill.id2,
      id3: bill.id3,
      id4: bill.id4,
      obligorFirstName: bill.customer?.firstName || "",
      obligorLastName: bill.customer?.lastName || "",
      obligorAddress: bill.customer?.address || "",
      obligorCity: bill.customer?.city || "",
      obligorCountry: bill.customer?.country || "",
      obligorPostalCode: bill.customer?.postal || "",
      obligorState: bill.customer?.state || "",
      emailAddress: bill.customer?.email || "",
      phoneNumber: bill.customer?.mobilePhone || bill.customer?.phone || "",
      merchantCustomerId: bill.customer?.merchantCustomerId || "",
      isTaxExempt:
        bill.isTaxExempt === "SALESTAX"
          ? false
          : bill.isTaxExempt === "TAXEXEMPT"
            ? true
            : undefined,
      purchaseOrder: bill.purchaseOrder,
      taxAmount: bill.taxAmount,
    },
  };

  logger.info("Starting bill insert", {
    request: request,
  });

  try {
    const response = await fetch(
      `
      ${process.env.SERVICE_BASE_URL}/bills/bills/${decodeURIComponent(merchantName)}`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
        },
        method: "POST",
        body: JSON.stringify(request),
      }
    );

    if (!response.ok) {
      const error =
        (await processErrorResponse(response)) ||
        "An unknown error has occurred while attempting to create the bill.";

      logger.warn("Inserting bill resulted in an error", {
        error,
        status: response.status,
      });

      return {
        isSuccessful: false,
        billErrorMessage: error,
      };
    }

    revalidateTag(`${merchantName}/bills`, "max");

    const result = await response.json();

    logger.info("Completed inserting bill", { billId: result.billId });

    return {
      isSuccessful: true,
      billId: result.billId,
      customerId: customerId,
    };
  } catch (e) {
    logger.error("Error inserting bill", e, {
      request,
    });

    return {
      isSuccessful: false,
      billErrorMessage:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to insert the bill.",
    };
  }
}

/**
 * Deletes a bill via the BillService
 *
 * @param merchantName - the merchant's name (not FriendlyName)
 * @param billId - the bill ID
 * @returns - returns a promise of type IBaseResponse
 */
export async function deleteBill(
  merchantName: string,
  billId: string
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "deleteBill",
    merchantName,
    userName: profile?.userName,
  });

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageBillsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to delete a bill", {
      billId,
    });

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  const request = {
    user: {
      userName: profile?.userName,
    },
  };

  logger.info("Starting delete bill", {
    request: request,
    billId: billId,
    decodedMerchant: decodeURIComponent(merchantName),
  });

  try {
    const response = await fetch(
      `
      ${process.env.SERVICE_BASE_URL}/bills/bills/${decodeURIComponent(merchantName)}/${billId}`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
        },
        method: "DELETE",
        body: JSON.stringify(request),
      }
    );

    if (!response.ok) {
      const error =
        (await processErrorResponse(response)) ||
        "An unknown error has occurred while attempting to delete the bill.";

      logger.warn("Deleting bill resulted in an error", {
        error,
        status: response.status,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed deleting bill", {
      billId: billId,
      decodedMerchant: decodeURIComponent(merchantName),
    });

    revalidateTag(`${merchantName}/bills`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error deleting bill", e, {
      request,
      billId: billId,
      decodedMerchant: decodeURIComponent(merchantName),
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to delete the bill.",
    };
  }
}

/**
 *
 * @param merchantName
 * @param billId
 * @returns - a promise of type BillImageResponse
 */
export async function getBillImage(
  merchantName: string,
  billId: number
): Promise<BillImageResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "getBillImage",
    merchantName,
    userName: profile?.userName,
  });

  if (
    !profile?.claims.some((c: ClaimType) =>
      manageBillsClaims.some((m) => m === c)
    )
  ) {
    logger.warn("User is not authorized to get bill image", {
      billId,
    });

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get bill image by bill id", {
    merchantName: merchantName,
    billId: billId,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/bills/billimage/${decodeURIComponent(merchantName)}/${billId}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting bill image by bill id resulted in an error", {
        merchantName,
        billId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();
    logger.info("Completed get bill image by bill id", {
      billImageId: result.billImageId,
    });

    return {
      billImage: result,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting bill image by bill id", e, {
      merchantName: merchantName,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get bill image by bill id",
    };
  }
}
