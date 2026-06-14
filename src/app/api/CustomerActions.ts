"use server";

import { ICustomer } from "@/types/ICustomer";
import { max } from "ramda";
import {
  CustomerSearchResponse,
  GetCustomerResponse,
  ICreateCustomerResponse,
} from "../../types/CustomerResponse";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { IBaseResponse } from "@/types/IBaseResponse";
import { revalidateTag } from "next/cache";
import { create } from "../../../logger";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";

export async function getCustomersAdvancedSearch(
  firstName: string,
  lastName: string,
  emailAddress: string,
  take: string,
  skip: string,
  merchantName: string
): Promise<CustomerSearchResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const adjustedPageNumber = max(Number(skip) - 1, 0);
  const params = new URLSearchParams({
    skip: adjustedPageNumber.toString(),
    take: take,
  });
  const logger = create({
    method: "getCustomersAdvancedSearch",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get customers.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  if (firstName) {
    params.append("firstName", encodeURIComponent(firstName));
  }
  if (lastName) {
    params.append("lastName", encodeURIComponent(lastName));
  }
  if (emailAddress) {
    params.append("emailAddress", encodeURIComponent(emailAddress));
  }

  logger.info("Starting search for customers", {
    searchParams: params.toString(),
  });

  try {
    const response = await fetch(
      `${
        process.env.VTPLUS_BASE_API_URL
      }/customer/advancedsearch/${merchantName}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: ["customers"],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Search for customers resulted in an error", { error });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed customer search", { totalCount: result.totalCount });

    return {
      items: result.results,
      isSuccessful: true,
      totalCount: result.totalCount,
    };
  } catch (e) {
    logger.error("Error getting customers", e, {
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

export async function getCustomers(
  searchTerm: string,
  take: string,
  skip: string,
  merchantName: string
): Promise<CustomerSearchResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const adjustedPageNumber = max(Number(skip) - 1, 0);
  const params = new URLSearchParams({
    search: encodeURIComponent(searchTerm),
    skip: adjustedPageNumber.toString(),
    take: take,
  });
  const logger = create({
    method: "getCustomers",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get customers.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting search for customers", {
    searchParams: params.toString(),
  });

  try {
    const response = await fetch(
      `${
        process.env.VTPLUS_BASE_API_URL
      }/customer/search/${merchantName}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: ["customers"],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Search for customers resulted in an error", { error });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed customer search", { totalCount: result.totalCount });

    return {
      items: result.results,
      isSuccessful: true,
      totalCount: result.totalCount,
    };
  } catch (e) {
    logger.error("Error getting customers", e, {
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

export async function getCustomer(
  merchantName: string,
  customerId: string
): Promise<GetCustomerResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getCustomer",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get customer.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get customer", {
    customerId,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customer/${merchantName}/${customerId}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`customers/${customerId}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting customer resulted in an error", {
        customerId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed getting customer", { customerId });

    return {
      customer: result,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting customer", e, {
      customerId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get the requested customer",
    };
  }
}

export async function getCustomerByMerchantCustomerId(
  merchantName: string,
  merchantCustomerId: string
): Promise<GetCustomerResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getCustomerByMerchantCustomerId",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get customer.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get customer by merchant customer id", {
    merchantCustomerId,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customer/byMerchantCustomerId/${merchantName}/${merchantCustomerId}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`customers/byMerchantCustomerId/${{ merchantCustomerId }}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(
        "Getting customer by merchant customer id resulted in an error",
        {
          merchantCustomerId,
          error,
        }
      );

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed getting customer by merchant customer id", {
      merchantCustomerId,
    });

    return {
      customer: result,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting customer by merchant customer id", e, {
      merchantCustomerId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get the requested customer by merchant customer id",
    };
  }
}

export async function insertCustomer(
  customer: ICustomer,
  merchantName: string
): Promise<ICreateCustomerResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "insertCustomer",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to create a customer.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting insert customer", {
    customer,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customer/${merchantName}`,
      {
        body: JSON.stringify(customer),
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

      logger.warn("Inserting customer resulted in an error", {
        customer,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed inserting customer", { customerId: result.id });

    revalidateTag("customers", "max");

    return {
      customerId: result.id,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error inserting customer", e, {
      customer,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to create the customer",
    };
  }
}

export async function updateCustomer(
  customer: ICustomer,
  merchantName: string
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "updateCustomer",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to update a customer.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting update of customer", {
    customer,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customer/${merchantName}/${customer.customerId}`,
      {
        body: JSON.stringify(customer),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "PUT",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Updating customer resulted in an error", {
        customer,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed updating customer", {
      customerId: customer.customerId,
    });

    revalidateTag(`customers/${customer.customerId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error updating customer", e, {
      customer,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to update the customer",
    };
  }
}

export async function deleteCustomer(
  customerId: number,
  merchantName: string
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "deleteCustomer",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to delete a customer.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting deletion of customer");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customer/${merchantName}/${customerId}`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "DELETE",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Deleting customer resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed deletion of customer");

    revalidateTag(`customers`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error deleting customer", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to delete the customer",
    };
  }
}
