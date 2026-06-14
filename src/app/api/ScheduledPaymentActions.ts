"use server";

import { IScheduledPayment } from "@/components/Transaction/ScheduledPayment/Add/SetupPage.types";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { getUserBrowserInfo } from "@/helperFunctions/UserInfoResolver";
import { Application } from "@/types/enums/Application";
import { ClaimType } from "@/types/enums/ClaimType";
import { MakeScheduledAchPaymentRequest } from "@/types/MakeScheduledAchPaymentRequest";
import { MakeScheduledCreditPaymentRequest } from "@/types/MakeScheduledCreditPaymentRequest";
import { MakeScheduledSavedAccountPaymentRequest } from "@/types/MakeScheduledSavedAccountPaymentRequest";
import {
  CreateScheduledPaymentResponse,
  ScheduledPaymentDetailResponse,
  ScheduledPaymentSearchResponse,
} from "@/types/ScheduledPayment.types";
import { ScheduledPaymentResponse } from "@/types/ScheduledPaymentResponse";
import { ScheduledPaymentSearchParamKeys } from "@/types/searchParams/ScheduledPaymentSearchParamKeys";
import { format, formatISO, parse } from "date-fns";
import { revalidateTag } from "next/cache";
import { head } from "ramda";
import { v4 } from "uuid";
import { create } from "../../../logger";
import { getServerAuthSession } from "../[locale]/auth/configuration";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";
import {
  IScheduledPaymentDetailResponse,
  IScheduledPaymentsSearchResponse,
} from "./types/ScheduledPayment.types";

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

export async function makeScheduledCreditPayment(
  request: MakeScheduledCreditPaymentRequest,
  merchantName: string
): Promise<ScheduledPaymentResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "makeScheduledCreditPayment",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to schedule a credit payment.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting make scheduled credit payment");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/scheduledpayment/${merchantName}/credit`,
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

    logger.info("Completed make scheduled credit payment.");

    return await response.json();
  } catch (e) {
    logger.error("Error scheduling credit payment", e, {
      merchantCustomerID: request.merchantCustomerID,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred making scheduled credit payment",
    };
  }
}

export async function makeScheduledAchPayment(
  request: MakeScheduledAchPaymentRequest,
  merchantName: string
): Promise<ScheduledPaymentResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "makeScheduledAchPayment",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to schedule an ACH payment.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting make scheduled ach payment");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/scheduledpayment/${merchantName}/ach`,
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
      logger.warn("Error occurred scheduling ach payment", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed make scheduled ach payment.");

    return await response.json();
  } catch (e) {
    logger.error("Error scheduling ach payment", e, {
      merchantCustomerID: request.merchantCustomerID,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred scheduling ach payment",
    };
  }
}

export async function makeScheduledSavedAccountPayment(
  request: MakeScheduledSavedAccountPaymentRequest,
  merchantName: string
): Promise<ScheduledPaymentResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "makeScheduledSavedAccountPayment",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn(
      "User is not authorized to schedule payment for a saved account."
    );

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting make scheduled saved account payment");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/scheduledpayment/${merchantName}/saved`,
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
      logger.warn("Error occurred scheduling saved account payment", {
        error,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed make scheduled saved account payment.");

    return await response.json();
  } catch (e) {
    logger.error("Error scheduling saved account payment", e, {
      merchantCustomerID: request.merchantCustomerID,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred scheduling saved account payment",
    };
  }
}

export async function getScheduledPaymentDetailById(
  merchantName: string,
  scheduledPaymentId: string
): Promise<ScheduledPaymentDetailResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger(
    "getScheduledPaymentDetailById",
    merchantName,
    session
  );

  const params = new URLSearchParams({
    userId: profile?.userId.toString() ?? "0",
    globalTransactionId: v4(),
  });

  if (!profile?.claims.includes(ClaimType.ViewPaymentPlans)) {
    logger.warn("User is not authorized to search scheduled payments.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info(`Starting get scheduled payment detail.`, {
    scheduledPaymentId,
    merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/scheduledpaymentservice/detail/${merchantName}/${scheduledPaymentId}?${params.toString()}`,
      {
        next: {
          tags: [`scheduled-payment-${scheduledPaymentId}`],
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred getting scheduled payment detail", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed search for scheduled payments.");
    const results = (await response.json()) as IScheduledPaymentDetailResponse;

    return {
      isSuccessful: true,
      scheduledPaymentDetail: results,
    };
  } catch (e) {
    logger.error("Error retrieving scheduled payment detail", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred retrieving scheduled payment detail.",
    };
  }
}

export async function searchScheduledPayments(
  merchantName: string,
  take: string,
  searchTerm?: string,
  nextPageToken?: string,
  previousPageToken?: string
): Promise<ScheduledPaymentSearchResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = createLogger("searchScheduledPayments", merchantName, session);
  const params = new URLSearchParams({
    userId: profile?.userId.toString() ?? "0",
    nextPageToken: nextPageToken ?? "",
    previousPageToken: previousPageToken ?? "",
    pageSize: take,
    globalTransactionId: v4(),
  });

  if (!profile?.claims.includes(ClaimType.ViewPaymentPlans)) {
    logger.warn("User is not authorized to search scheduled payments.");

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

  logger.info("Starting search for scheduled payments");

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/scheduledpaymentservice/search/${merchantName}?${params.toString()}`,
      {
        next: {
          tags: [`scheduled-payments-${merchantName}`],
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred searching scheduled payments", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
        nextPageToken: null,
        previousPageToken: null,
      };
    }

    logger.info("Completed search for scheduled payments.");
    const results = (await response.json()) as IScheduledPaymentsSearchResponse;

    return {
      isSuccessful: true,
      nextPageToken: results.nextPageToken,
      previousPageToken: results.previousPageToken,
      scheduledPayments: results.paymentPlans.map((sp) => {
        const bill = head(sp.bills);

        return {
          id: sp.id,
          createdDate: sp.createdDate,
          status: sp.status,
          amount: sp.amount,
          amountCollected: sp.amountCollected,
          billTypeName: bill?.billTypeName || "",
          id1: bill?.id1 || "",
          identifier1Label: bill?.identifier1Label || "",
          id2: bill?.id2 || "",
          identifier2Label: bill?.identifier2Label || "",
          id3: bill?.id3 || "",
          identifier3Label: bill?.identifier3Label || "",
          id4: bill?.id4 || "",
          identifier4Label: bill?.identifier4Label || "",
          planType: sp.planType,
          scheduleType: sp.scheduleType,
          payorFirstName: sp.payorFirstName || "",
          payorLastName: sp.payorLastName || "",
        };
      }),
    };
  } catch (e) {
    logger.error("Error retrieving scheduled payments", e);

    return {
      isSuccessful: false,
      nextPageToken: null,
      previousPageToken: null,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred retrieving scheduled payments.",
    };
  }
}

export async function advancedSearchScheduledPayments(
  merchantName: string,
  searchParams: ReadonlyMap<ScheduledPaymentSearchParamKeys, string>
): Promise<ScheduledPaymentSearchResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "advancedSearchScheduledPayments",
    merchantName,
    userName: session?.user?.userName,
  });
  const params = new URLSearchParams({
    billTypeId: searchParams.get("billTypeId") ?? "",
    globalTransactionId: v4(),
    id1: searchParams.get("id1") ?? "",
    id2: searchParams.get("id2") ?? "",
    id3: searchParams.get("id3") ?? "",
    id4: searchParams.get("id4") ?? "",
    payorFirstName: searchParams.get("payorFirstName") ?? "",
    payorLastName: searchParams.get("payorLastName") ?? "",
    status: searchParams.get("status") ?? "",
    nextPageToken: searchParams.get("nextPageToken") ?? "",
    previousPageToken: searchParams.get("previousPageToken") ?? "",
    pageSize: searchParams.get("pageSize") ?? "",
    transactionDate: searchParams.get("transactionDate") ?? "",
    paymentPlanId: searchParams.get("planId") ?? "",
    userId: profile?.userId.toString() ?? "0",
  });

  if (!profile?.claims.includes(ClaimType.ViewPaymentPlans)) {
    logger.warn("User is not authorized to search scheduled payments.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
      nextPageToken: null,
      previousPageToken: null,
    };
  }

  logger.info("Starting advanced search of scheduled payments", {
    merchantName: merchantName,
    params: params.toString(),
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/scheduledpaymentservice/search/advanced/${merchantName}?${params.toString()}`,
      {
        next: {
          tags: [`scheduled-payments-${merchantName}`],
        },
        method: "GET",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(
        "Error occurred performing advanced search of scheduled payments",
        {
          error,
          status: response.status,
          statusText: response.statusText,
        }
      );
      return {
        isSuccessful: false,
        message: error,
        nextPageToken: null,
        previousPageToken: null,
      };
    }

    logger.info("Completed advanced search for scheduled payments.");
    const results = (await response.json()) as IScheduledPaymentsSearchResponse;

    return {
      isSuccessful: true,
      nextPageToken: results.nextPageToken,
      previousPageToken: results.previousPageToken,
      scheduledPayments: results.paymentPlans.map((sp) => {
        const bill = head(sp.bills);

        return {
          id: sp.id,
          createdDate: sp.createdDate,
          status: sp.status,
          amount: sp.amount,
          amountCollected: sp.amountCollected,
          billTypeName: bill?.billTypeName || "",
          id1: bill?.id1 || "",
          identifier1Label: bill?.identifier1Label || "",
          id2: bill?.id2 || "",
          identifier2Label: bill?.identifier2Label || "",
          id3: bill?.id3 || "",
          identifier3Label: bill?.identifier3Label || "",
          id4: bill?.id4 || "",
          identifier4Label: bill?.identifier4Label || "",
          planType: sp.planType,
          scheduleType: sp.scheduleType,
          payorFirstName: sp.payorFirstName || "",
          payorLastName: sp.payorLastName || "",
        };
      }),
    };
  } catch (e) {
    logger.error("Error performing advanced search of scheduled payments", e);

    return {
      isSuccessful: false,
      nextPageToken: null,
      previousPageToken: null,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred retrieving scheduled payments.",
    };
  }
}

export async function createPaymentPlan(
  merchantName: string,
  request: IScheduledPayment
): Promise<CreateScheduledPaymentResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const { userAgent, clientIp } = await getUserBrowserInfo();
  const globalTransactionId = v4();

  const logger = create({
    method: "createPaymentPlan",
    globalTransactionId,
    merchantName: decodedMerchantName,
    userName: session?.user?.userName,
  });

  if (!profile?.claims.includes(ClaimType.CreatePaymentPlanInMerchantView)) {
    logger.warn("User is not authorized to create scheduled payments.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting creation of payment plan");

  const now = new Date();
  const requestBody = {
    globalTransactionId,
    application: Application.VirtualTerminal,
    userId: profile?.userId ?? 0,
    customerId: request.customer.customerId,
    billTypeId: request.bill.billTypeId,
    billTypeVersionId: request.bill.billTypeVersionId,
    id1: request.bill.id1,
    id2: request.bill.id2 ?? "",
    id3: request.bill.id3 ?? "",
    id4: request.bill.id4 ?? "",
    totalAmount: request.structure.amount,
    paymentPlanScheduleType: request.structure.scheduleType,
    paymentPlanAuthorizationType: request.structure.authorizationType,
    primaryAccountToken: request.structure.primaryAccount?.token,
    secondaryAccountToken: request.structure.secondaryAccount?.token ?? null,
    numberOfInstances: request.structure.numberOfPayments,
    paymentAmount: request.structure.paymentAmount,
    finalPaymentAmount: request.structure.finalPaymentAmount,
    primaryAccountFeeAmount: request.structure.paymentFeeAmount,
    primaryAccountFinalFeeAmount: request.structure.finalPaymentFeeAmount,
    secondaryAccountFeeAmount:
      request.structure.secondaryAccountPaymentFee ?? 0,
    secondaryAccountFinalFeeAmount:
      request.structure.secondaryAccountFinalPaymentFee ?? 0,
    firstPaymentDate: formatISO(
      parse(
        `${request.structure.firstPaymentDate} ${format(now, "HH:mm:ss")}`,
        "MM-dd-yyyy HH:mm:ss",
        now
      )
    ),
    secondPaymentDate: request.structure.secondPaymentDate
      ? formatISO(
          parse(
            `${request.structure.secondPaymentDate} ${format(now, "HH:mm:ss")}`,
            "MM-dd-yyyy HH:mm:ss",
            now
          )
        )
      : null,
    payorFirstName: request.customer.firstName,
    payorMiddleName: request.customer.middleName,
    payorLastName: request.customer.lastName,
    payorEmail: request.customer.email,
    payorAddress: request.customer.address,
    payorCity: request.customer.city,
    payorState: request.customer.state,
    payorCountry: request.customer.country,
    payorPostalCode: request.customer.postal,
    payorPhoneNumber:
      request.customer.phone || request.customer.mobilePhone || "",
    scheduledPaymentInstances: request.instances.map((instance) => ({
      executionDateTime: formatISO(instance.paymentDate),
      amount: instance.amount,
    })),
  };

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/scheduledpaymentservice/create/paymentplan/${merchantName}`,
      {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Content-Type": "application/json",
          "X-Client-User-Agent": userAgent,
          "X-Client-IP": clientIp ?? "",
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred creating payment plan", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed creation of payment plan.");
    const results = (await response.json()) as { id: number };

    revalidateTag(`scheduled-payments-${merchantName}`, "max");

    return {
      isSuccessful: true,
      scheduledPaymentId: results.id,
    };
  } catch (e) {
    logger.error("Error creating payment plan", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred creating payment plan.",
    };
  }
}

export async function createFixedRecurringPayment(
  merchantName: string,
  request: IScheduledPayment
): Promise<CreateScheduledPaymentResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const { userAgent, clientIp } = await getUserBrowserInfo();
  const globalTransactionId = v4();
  const logger = create({
    method: "createFixedRecurringPayment",
    merchantName: decodedMerchantName,
    userName: session?.user?.userName,
  });

  if (!profile?.claims.includes(ClaimType.CreatePaymentPlanInMerchantView)) {
    logger.warn("User is not authorized to create scheduled payments.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting creation of fixed recurring payment");

  const now = new Date();
  const requestBody = {
    globalTransactionId,
    application: Application.VirtualTerminal,
    userId: profile?.userId ?? 0,
    customerId: request.customer.customerId,
    billTypeId: request.bill.billTypeId,
    billTypeVersionId: request.bill.billTypeVersionId,
    id1: request.bill.id1,
    id2: request.bill.id2 ?? "",
    id3: request.bill.id3 ?? "",
    id4: request.bill.id4 ?? "",
    paymentPlanScheduleType: request.structure.scheduleType,
    paymentPlanAuthorizationType: request.structure.authorizationType,
    primaryAccountToken: request.structure.primaryAccount?.token,
    secondaryAccountToken: request.structure.secondaryAccount?.token ?? null,
    numberOfInstances: request.structure.numberOfPayments,
    paymentAmount: request.structure.paymentAmount,
    primaryAccountFeeAmount: request.structure.paymentFeeAmount,
    secondaryAccountFeeAmount:
      request.structure.secondaryAccountPaymentFee ?? 0,
    firstPaymentDate: formatISO(
      parse(
        `${request.structure.firstPaymentDate} ${format(now, "HH:mm:ss")}`,
        "MM-dd-yyyy HH:mm:ss",
        now
      )
    ),
    secondPaymentDate: request.structure.secondPaymentDate
      ? formatISO(
          parse(
            `${request.structure.secondPaymentDate} ${format(now, "HH:mm:ss")}`,
            "MM-dd-yyyy HH:mm:ss",
            now
          )
        )
      : null,
    payorFirstName: request.customer.firstName,
    payorMiddleName: request.customer.middleName,
    payorLastName: request.customer.lastName,
    payorEmail: request.customer.email,
    payorAddress: request.customer.address,
    payorCity: request.customer.city,
    payorState: request.customer.state,
    payorCountry: request.customer.country,
    payorPostalCode: request.customer.postal,
    payorPhoneNumber:
      request.customer.phone || request.customer.mobilePhone || "",
    scheduledPaymentInstances: request.instances.map((instance) => ({
      executionDateTime: formatISO(instance.paymentDate),
      amount: instance.amount,
    })),
  };

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/scheduledpaymentservice/create/recurring/fixed/${merchantName}`,
      {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Content-Type": "application/json",
          "X-Client-User-Agent": userAgent,
          "X-Client-IP": clientIp ?? "",
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred creating fixed recurring payment", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed creation of fixed recurring payment.");
    const results = (await response.json()) as { id: number };

    revalidateTag(`scheduled-payments-${merchantName}`, "max");

    return {
      isSuccessful: true,
      scheduledPaymentId: results.id,
    };
  } catch (e) {
    logger.error("Error creating fixed recurring payment", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred creating scheduled payment.",
    };
  }
}

export async function createDateEndingRecurringPayment(
  merchantName: string,
  request: IScheduledPayment
): Promise<CreateScheduledPaymentResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const { userAgent, clientIp } = await getUserBrowserInfo();
  const globalTransactionId = v4();
  const logger = create({
    method: "createDateEndingRecurringPayment",
    merchantName: decodedMerchantName,
    userName: session?.user?.userName,
  });

  if (!profile?.claims.includes(ClaimType.CreatePaymentPlanInMerchantView)) {
    logger.warn("User is not authorized to create scheduled payments.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting creation of date-ending recurring payment");

  const now = new Date();
  const requestBody = {
    globalTransactionId,
    application: Application.VirtualTerminal,
    userId: profile?.userId ?? 0,
    customerId: request.customer.customerId,
    paymentPlanScheduleType: request.structure.scheduleType,
    paymentPlanAuthorizationType: request.structure.authorizationType,
    billTypeId: request.bill.billTypeId,
    billTypeVersionId: request.bill.billTypeVersionId,
    id1: request.bill.id1,
    id2: request.bill.id2 ?? "",
    id3: request.bill.id3 ?? "",
    id4: request.bill.id4 ?? "",
    paymentAmount: request.structure.paymentAmount,
    firstPaymentDate: formatISO(
      parse(
        `${request.structure.firstPaymentDate} ${format(now, "HH:mm:ss")}`,
        "MM-dd-yyyy HH:mm:ss",
        now
      )
    ),
    secondPaymentDate: request.structure.secondPaymentDate
      ? formatISO(
          parse(
            `${request.structure.secondPaymentDate} ${format(now, "HH:mm:ss")}`,
            "MM-dd-yyyy HH:mm:ss",
            now
          )
        )
      : null,
    endDate: request.structure.endDate
      ? formatISO(
          parse(
            `${request.structure.endDate} ${format(now, "HH:mm:ss")}`,
            "MM-dd-yyyy HH:mm:ss",
            now
          )
        )
      : null,
    primaryAccountToken: request.structure.primaryAccount?.token,
    secondaryAccountToken: request.structure.secondaryAccount?.token ?? null,
    payorFirstName: request.customer.firstName,
    payorMiddleName: request.customer.middleName,
    payorLastName: request.customer.lastName,
    payorEmail: request.customer.email,
    payorAddress: request.customer.address,
    payorCity: request.customer.city,
    payorState: request.customer.state,
    payorCountry: request.customer.country,
    payorPostalCode: request.customer.postal,
    payorPhoneNumber:
      request.customer.phone || request.customer.mobilePhone || "",
    primaryAccountFeeAmount: request.structure.paymentFeeAmount,
    secondaryAccountFeeAmount:
      request.structure.secondaryAccountPaymentFee ?? 0,
    scheduledPaymentInstances: request.instances.map((instance) => ({
      executionDateTime: formatISO(instance.paymentDate),
      amount: instance.amount,
    })),
  };

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/scheduledpaymentservice/create/recurring/ending/${merchantName}`,
      {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Content-Type": "application/json",
          "X-Client-User-Agent": userAgent,
          "X-Client-IP": clientIp ?? "",
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred creating date-ending recurring payment", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed creation of date-ending recurring payment.");
    const results = (await response.json()) as { id: number };

    revalidateTag(`scheduled-payments-${merchantName}`, "max");

    return {
      isSuccessful: true,
      scheduledPaymentId: results.id,
    };
  } catch (e) {
    logger.error("Error creating date-ending recurring payment", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred creating scheduled payment.",
    };
  }
}

export async function createOpenEndedRecurringPayment(
  merchantName: string,
  request: IScheduledPayment
): Promise<CreateScheduledPaymentResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const decodedMerchantName = decodeURIComponent(merchantName);
  const { userAgent, clientIp } = await getUserBrowserInfo();
  const globalTransactionId = v4();
  const logger = create({
    method: "createOpenEndedRecurringPayment",
    merchantName: decodedMerchantName,
    userName: session?.user?.userName,
  });

  if (!profile?.claims.includes(ClaimType.CreatePaymentPlanInMerchantView)) {
    logger.warn("User is not authorized to create scheduled payments.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting creation of open-ended recurring payment");

  const now = new Date();
  const requestBody = {
    globalTransactionId,
    application: Application.VirtualTerminal,
    userId: profile?.userId ?? 0,
    customerId: request.customer.customerId,
    paymentPlanScheduleType: request.structure.scheduleType,
    paymentPlanAuthorizationType: request.structure.authorizationType,
    billTypeId: request.bill.billTypeId,
    billTypeVersionId: request.bill.billTypeVersionId,
    id1: request.bill.id1,
    id2: request.bill.id2 ?? "",
    id3: request.bill.id3 ?? "",
    id4: request.bill.id4 ?? "",
    paymentAmount: request.structure.paymentAmount,
    firstPaymentDate: formatISO(
      parse(
        `${request.structure.firstPaymentDate} ${format(now, "HH:mm:ss")}`,
        "MM-dd-yyyy HH:mm:ss",
        now
      )
    ),
    secondPaymentDate: request.structure.secondPaymentDate
      ? formatISO(
          parse(
            `${request.structure.secondPaymentDate} ${format(now, "HH:mm:ss")}`,
            "MM-dd-yyyy HH:mm:ss",
            now
          )
        )
      : null,
    primaryAccountToken: request.structure.primaryAccount?.token,
    secondaryAccountToken: request.structure.secondaryAccount?.token ?? null,
    payorFirstName: request.customer.firstName,
    payorMiddleName: request.customer.middleName,
    payorLastName: request.customer.lastName,
    payorEmail: request.customer.email,
    payorAddress: request.customer.address,
    payorCity: request.customer.city,
    payorState: request.customer.state,
    payorCountry: request.customer.country,
    payorPostalCode: request.customer.postal,
    payorPhoneNumber:
      request.customer.phone || request.customer.mobilePhone || "",
    primaryAccountFeeAmount: request.structure.paymentFeeAmount,
    secondaryAccountFeeAmount:
      request.structure.secondaryAccountPaymentFee ?? 0,
    scheduledPaymentInstances: request.instances.map((instance) => ({
      executionDateTime: formatISO(instance.paymentDate),
      amount: instance.amount,
    })),
  };

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/scheduledpaymentservice/create/recurring/open/${merchantName}`,
      {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Content-Type": "application/json",
          "X-Client-User-Agent": userAgent,
          "X-Client-IP": clientIp ?? "",
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Error occurred creating open-ended recurring payment", {
        error,
        status: response.status,
        statusText: response.statusText,
      });
      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed creation of open-ended recurring payment.");
    const results = (await response.json()) as { id: number };

    revalidateTag(`scheduled-payments-${merchantName}`, "max");

    return {
      isSuccessful: true,
      scheduledPaymentId: results.id,
    };
  } catch (e) {
    logger.error("Error creating open-ended recurring payment", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred creating scheduled payment.",
    };
  }
}
