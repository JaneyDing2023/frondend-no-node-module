"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import {
  IAchTokenAccount,
  ICreateCustomerAccountResponse,
  ICreditTokenAccount,
} from "@/types/CreditTokenAccount";
import {
  CreateAccountResponse,
  CreateCustomerAccount,
} from "@/types/CustomerAccount";
import {
  GetCustomerAccountResponse,
  GetCustomerAccountsResponse,
} from "@/types/GetCustomerAccountsResponse";
import { IBaseResponse } from "@/types/IBaseResponse";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { revalidateTag } from "next/cache";
import { descend, groupBy, map, pipe, prop, sort, takeLast } from "ramda";
import { create } from "../../../logger";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";
import { ICustomerAccountResponse } from "./types/ICustomerAccountResponse";

const padded = (value?: number | null) => {
  if (!value) {
    return "";
  }

  if (value < 10) {
    return `0${value}`;
  }

  return value.toString();
};

export async function getCustomerAccounts(
  merchantName: string,
  customerId: string
): Promise<GetCustomerAccountsResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getCustomerAccounts",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get customer accounts.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get customer accounts.", {
    customerId,
  });

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`customeraccount/${customerId}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting customer accounts resulted in an error.", {
        customerId,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const results: ICustomerAccountResponse[] = await response.json();

    logger.info("Completed getting customer accounts.", { customerId });

    const groupedResults = pipe(
      map((a: ICustomerAccountResponse) => {
        const { expirationMonth, expirationYear, ...rest } = a;
        const expirationDate = `${padded(expirationMonth)}/${
          expirationYear || "0000"
        }`;

        return { ...rest, expirationDate };
      }),
      sort<ICustomerAccount>(descend(prop("isDefault"))),
      groupBy((row: ICustomerAccount) =>
        prop("tokenPaymentMethod")(row).toString()
      )
    )(results);

    return {
      creditCardCustomerAccounts:
        groupedResults[TokenPaymentMethod.Credit] || [],
      achCustomerAccounts: groupedResults[TokenPaymentMethod.ACH] || [],
      debitCardCustomerAccounts: groupedResults[TokenPaymentMethod.Debit] || [],
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting customer accounts.", e, {
      customerId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get customer accounts.",
    };
  }
}

export async function getCustomerAccount(
  merchantName: string,
  customerId: string,
  nickname: string
): Promise<GetCustomerAccountResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getCustomerAccount",
    merchantName,
    customerId,
    nickname,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get customer account.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get customer account.");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}/${nickname}`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        next: {
          tags: [`customeraccount/${customerId}/${nickname}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting customer account resulted in an error.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const results: ICustomerAccountResponse = await response.json();
    const { expirationMonth, expirationYear, ...rest } = results;
    const expirationDate = `${padded(expirationMonth)}/${
      expirationYear || "0000"
    }`;

    logger.info("Completed getting customer account.");

    return {
      account: { ...rest, expirationDate },
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting customer account.", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get customer account.",
    };
  }
}

export async function insertCustomerAccountFromCreditToken(
  merchantName: string,
  customerId: number,
  account: ICreditTokenAccount
): Promise<ICreateCustomerAccountResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "insertCustomerAccountFromCreditToken",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn(
      "User is not authorized to insert customer account from credit token."
    );

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting insert customer account.");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}/token/credit`,
      {
        body: JSON.stringify(account),
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Inserting customer account resulted in an error.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed inserting customer account.");

    revalidateTag(`customeraccount/${customerId}`, "max");

    return {
      accountNumber: account.accountNumber,
      isSuccessful: true,
      nickname: result.nickname,
      paymentMethod: result.paymentMethod,
    };
  } catch (e) {
    logger.error("Error inserting customer account.", e, {
      account,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to create the customer account.",
    };
  }
}

export async function insertCustomerAccountFromAchToken(
  merchantName: string,
  customerId: number,
  account: IAchTokenAccount
): Promise<ICreateCustomerAccountResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "insertCustomerAccountFromAchToken",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn(
      "User is not authorized to insert customer account from ACH token."
    );

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting insert customer account from ACH token.");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}/token/ach`,
      {
        body: JSON.stringify(account),
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Inserting customer account resulted in an error.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed inserting customer account.");

    revalidateTag(`customeraccount/${customerId}`, "max");

    return {
      isSuccessful: true,
      nickname: result.nickname,
      paymentMethod: result.paymentMethod,
    };
  } catch (e) {
    logger.error("Error inserting customer account from ACH token.", e, {
      account,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to create the customer account.",
    };
  }
}

export async function insertCreditCardAccount(
  merchantName: string,
  customerId: string,
  account: CreateCustomerAccount
): Promise<CreateAccountResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "insertCreditCardAccount",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to insert customer credit account.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting insert customer credit account.");

  try {
    const [month = "0", year = "0"] = (account.expirationDate || "").split("/");
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}/credit`,
      {
        body: JSON.stringify({
          cardNumber: account.cardNumber,
          expirationMonth: Number(month),
          expirationYear: Number(year),
          nameOnAccount: account.nameOnAccount,
          isDefault: account.isDefault ?? false,
          tokenPaymentMethod: TokenPaymentMethod.Credit,
          paymentMethod: PaymentMethod.Unassigned,
          firstName: account.firstName,
          middleName: account.middleName,
          lastName: account.lastName,
          email: account.email,
          address: account.address,
          country: account.country,
          city: account.city,
          state: account.state,
          postal: account.postal,
          phone: account.phone,
          phoneCountry: account.phoneCountry,
        }),
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );
    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Inserting customer credit account resulted in an error.", {
        account: {
          cardNumber: takeLast(4, account.cardNumber),
          tokenPaymentMethod: TokenPaymentMethod.Credit,
          paymentMethod: PaymentMethod.Unassigned,
        },
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed inserting customer credit account.");

    revalidateTag(`customeraccount/${customerId}`, "max");

    return {
      isSuccessful: true,
      accountNumber: result.accountNumber,
      nickName: result.nickname,
      paymentMethod: result.paymentMethod,
    };
  } catch (e) {
    logger.error("Error inserting customer credit account.", e, {
      account,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to create the customer credit account.",
    };
  }
}

export async function insertAchAccount(
  merchantName: string,
  customerId: string,
  account: CreateCustomerAccount
): Promise<CreateAccountResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "insertAchAccount",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to insert customer ACH account.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting insert customer ACH account.");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}/ach`,
      {
        body: JSON.stringify({
          accountNumber: account.accountNumber,
          accountType: account.accountType,
          routingNumber: account.routingNumber,
          nameOnAccount: account.nameOnAccount,
          isDefault: account.isDefault ?? false,
          tokenPaymentMethod: TokenPaymentMethod.ACH,
          paymentMethod: PaymentMethod.ACH,
          firstName: account.firstName,
          middleName: account.middleName,
          lastName: account.lastName,
          email: account.email,
          address: account.address,
          country: account.country,
          city: account.city,
          state: account.state,
          postal: account.postal,
          phone: account.phone,
          phoneCountry: account.phoneCountry,
          achStandardEntryClass: Number(account.achStandardEntryClass || "0"),
        }),
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Inserting customer ACH account resulted in an error.", {
        account: {
          accountNumber: takeLast(4, account.accountNumber),
          tokenPaymentMethod: TokenPaymentMethod.ACH,
          paymentMethod: PaymentMethod.ACH,
        },
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = await response.json();

    logger.info("Completed inserting customer ACH account.");

    revalidateTag(`customeraccount/${customerId}`, "max");

    return {
      accountNumber: result.accountNumber,
      isSuccessful: true,
      nickName: result.nickname,
      paymentMethod: result.paymentMethod,
    };
  } catch (e) {
    logger.error("Error inserting customer ACH account.", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to create the customer ACH account.",
    };
  }
}

export async function updateCustomerAccount(
  merchantName: string,
  customerId: string,
  account: ICustomerAccount
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "updateCustomerAccount",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to update customer account.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting update of customer account.");

  try {
    const [month = "0", year = "0"] = (account.expirationDate || "").split("/");
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}`,
      {
        body: JSON.stringify({
          ...account,
          expirationMonth: Number(month),
          expirationYear: Number(year),
        }),
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "PUT",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Updating customer account resulted in an error.", {
        account: {
          accountNumber: takeLast(4, account.accountNumber),
          tokenPaymentMethod: TokenPaymentMethod.ACH,
          paymentMethod: PaymentMethod.ACH,
        },
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed updating customer account.");

    revalidateTag(`customeraccount/${customerId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error updating customer account.", e, {
      account,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to update the customer's account.",
    };
  }
}

export async function setCustomerDefaultAccount(
  merchantName: string,
  customerId: string,
  account: ICustomerAccount
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "setCustomerDefaultAccount",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to set customer default account.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting Set customer default");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}/SetAsDefault`,
      {
        body: JSON.stringify(account),
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Setting customer default account resulted in an error.", {
        account: {
          accountNumber: takeLast(4, account.accountNumber),
          tokenPaymentMethod: TokenPaymentMethod.ACH,
          paymentMethod: PaymentMethod.ACH,
        },
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed set customer default account.");

    revalidateTag(`customeraccount/${customerId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error setting customer default account.", e, {
      account,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to set customer's default account.",
    };
  }
}

export async function deleteCustomerAccount(
  merchantName: string,
  customerId: string,
  nickname: string
): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "deleteCustomerAccount",
    merchantName,
    customerId,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to delete customer account.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting delete of customer account");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/customeraccount/${merchantName}/${customerId}`,
      {
        body: JSON.stringify({ nickname }),
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "DELETE",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Deleting customer account resulted in an error.", {
        responseStatus: response.status,
        nickname,
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed Delete customer account.");

    revalidateTag(`customeraccount/${customerId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error deleting customer account.", e, {
      nickname,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to delete the customer's account.",
    };
  }
}
