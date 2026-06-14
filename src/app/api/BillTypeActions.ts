"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import {
  BillTypePaymentsDisabledMessagesResponse,
  BillTypesResponse,
  BillTypeVersionResponse,
  IBillTypePaymentsDisabledMessage,
} from "@/types/billTypes";
import { IBaseResponse } from "@/types/IBaseResponse";
import { revalidateTag } from "next/cache";
import { pick } from "ramda";
import { create } from "../../../logger";
import { getServerAuthSession } from "../[locale]/auth/configuration";
import { adminRoles } from "../[locale]/auth/RouteAuthorization";
import { processErrorResponse } from "./ResponseHelpers";
import {
  ICreateResponse,
  IGetBillTypePaymentsDisabledMessagesResponse,
  IGetMerchantBillTypeResponse,
  IGetMerchantBillTypesResponse,
  IGetMerchantPaymentPlanBillTypesResponse,
} from "./types/BillType.types";

export async function getActiveBillTypes(
  merchant: string
): Promise<BillTypesResponse> {
  const session = await getServerAuthSession();
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: "getActiveBillTypes",
    merchant: merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get active bill types.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting Get Merchant Active Bill Types", {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/BillType/list`,
      {
        body: JSON.stringify({
          merchant: { merchantName: merchantName },
          includeInActive: false,
        }),
        headers: { "Content-Type": "application/json; charset=utf-8" },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Get active bill types resulted in an error", { error });

      return {
        isSuccessful: false,
        message:
          error || "An error has occurred trying to get active bill types",
      };
    }

    const result: IGetMerchantBillTypesResponse = await response.json();

    if (!result.isSuccess) {
      const error = result.hasMessage
        ? result.returnMessages.join(", ")
        : "Error retrieving active bill types.";

      logger.warn("Error occurred while fetching active bill types.", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed Get active bill types", { result });

    return {
      billTypes: result.billTypes.map((b) => ({
        billTypeId: b.billTypeId,
        isActive: b.isActive,
        isDefaultBillTypeForMerchant: b.isDefaultBillTypeForMerchant,
        name: b.name,
        transactionTypeId: b.transactionTypeId,
        billTypeVersion: {
          billTypeVersionId: b.billTypeVersion.billTypeVersionId,
          paymentPlanEligible: b.billTypeVersion.paymentPlanEligible,
          notificationEligible: b.billTypeVersion.notificationEligible,
          autoPayEligible: b.billTypeVersion.autoPayEligible,
          paymentsDisabled: b.billTypeVersion.paymentsDisabled,
        },
      })),
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting active bill types", e, { Merchant: merchant });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get active bill types",
    };
  }
}

export async function getBillTypePaymentsDisabledMessages(
  merchant: string,
  billTypeId: string
): Promise<BillTypePaymentsDisabledMessagesResponse> {
  const session = await getServerAuthSession();
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: "getBillTypePaymentsDisabledMessages",
    merchant: merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get payments disabled messages.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting getting bill type payments disabled messages.", {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/BillType/getPaymentsDisabledMessages`,
      {
        body: JSON.stringify({
          billType: { billTypeId },
          merchant: { merchantName: merchantName },
        }),
        headers: { "Content-Type": "application/json; charset=utf-8" },
        method: "POST",
        next: { tags: [`billTypes/paymentsDisabled/${billTypeId}`] },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(
        "Getting bill type payments disabled messages resulted in an error",
        {
          error,
        }
      );

      return {
        isSuccessful: false,
        message:
          error ||
          "An error has occurred trying to get the disabled messages of the bill type.",
      };
    }

    const result: IGetBillTypePaymentsDisabledMessagesResponse =
      await response.json();

    if (!result.isSuccess) {
      const error = result.hasMessage
        ? result.returnMessages.join(", ")
        : "An error has occurred trying to get the disabled messages of the bill type.";

      logger.warn(
        "Getting bill type payments disabled messages resulted in an error",
        {
          error,
        }
      );

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed getting bill type payments disabled messages", {
      result,
    });

    return {
      billTypeId: result.billTypeId,
      billTypeName: result.billTypeName,
      paymentsDisabled: result.paymentsDisabled,
      paymentsDisabledMessages: result.paymentsDisabledMessages,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting bill type payments disabled messages", e, {
      Merchant: merchant,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get the disabled messages of the bill type.",
    };
  }
}

export async function updatePaymentsDisabled(
  merchantName: string,
  billTypeId: number,
  paymentsDisabled: boolean,
  paymentsDisabledMessages: IBillTypePaymentsDisabledMessage[]
): Promise<IBaseResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "updatePaymentsDisabled",
    merchantName,
    billTypeId,
    userName: profile?.userName,
  });

  if (!adminRoles.some((r) => r === profile?.role)) {
    logger.warn("User is not authorized to update payments disabled messages.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting update of the bill type's payments disabled details", {
    merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/BillType/updatePaymentsDisabledMessages`,
      {
        body: JSON.stringify({
          credentials: { username: session?.user?.userName || "" },
          merchant: { merchantName: decodeURIComponent(merchantName) },
          billType: { billTypeId },
          paymentsDisabled,
          paymentsDisabledMessages,
        }),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn(
        "Updating the bill type's payments disabled details resulted in an error",
        {
          billTypeId,
          error,
        }
      );

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as ICreateResponse;

    if (!result.isSuccess) {
      const error = result.hasMessage
        ? result.returnMessages.join(", ")
        : "An error has occurred trying to update the disabled messages of the bill type.";

      logger.warn(
        "Updating bill type payments disabled messages resulted in an error",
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
      "Completed updating the bill type's payments disabled details",
      {
        billTypeId,
      }
    );

    revalidateTag(`billTypes/paymentsDisabled/${billTypeId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error(
      "Error updating the bill type's payments disabled details",
      e,
      {
        billTypeId,
      }
    );

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to update the bill type's payments disabled details",
    };
  }
}

export async function getPaymentPlanEligibleBillTypes(
  merchant: string
): Promise<BillTypesResponse> {
  const session = await getServerAuthSession();
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: "getPaymentPlanEligibleBillTypes",
    merchant: merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn(
      "User is not authorized to get payment plan eligible bill types."
    );

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting Get Merchant Payment Plan Eligible Bill Types", {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/BillType/list`,
      {
        body: JSON.stringify({
          merchant: { merchantName: merchantName },
          includeInActive: false,
        }),
        headers: { "Content-Type": "application/json; charset=utf-8" },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Get Payment Plan Eligible Bill Types resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message:
          error ||
          "An error has occurred trying to get Payment Plan Eligible Bill Types",
      };
    }

    const result: IGetMerchantPaymentPlanBillTypesResponse =
      await response.json();

    if (!result.isSuccess) {
      const error = result.hasMessage
        ? result.returnMessages.join(", ")
        : "An error has occurred trying to get Payment Plan Eligible Bill Types";

      logger.warn("Get Payment Plan Eligible Bill Types resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed Get Payment Plan Eligible Bill Types", { result });

    return {
      billTypes: result.billTypes.filter(
        (b) => b.billTypeVersion?.paymentPlanEligible === true
      ),
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting Payment Plan Eligible Bill Types", e, {
      Merchant: merchant,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get Payment Plan Eligible Bill Types",
    };
  }
}

export async function getPaymentBillTypes(
  merchant: string
): Promise<BillTypesResponse> {
  const session = await getServerAuthSession();
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: "getPaymentBillTypes",
    merchant: merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get payment bill types.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting Get Merchant Payment Bill Types", {
    decodedMerchantName: merchantName,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/BillType/list`,
      {
        body: JSON.stringify({
          merchant: { merchantName: merchantName },
          includeInActive: false,
        }),
        headers: { "Content-Type": "application/json; charset=utf-8" },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Get Payment Bill Types resulted in an error", { error });

      return {
        isSuccessful: false,
        message:
          error || "An error has occurred trying to get Payment Bill Types",
      };
    }

    const result: IGetMerchantBillTypesResponse = await response.json();

    if (!result.isSuccess) {
      const error = result.hasMessage
        ? result.returnMessages.join(", ")
        : "An error has occurred trying to get Payment Bill Types";

      logger.warn("Get Payment Bill Types resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Completed Get Payment Bill Types", { result });

    return {
      billTypes: result.billTypes.filter(
        (b) => b.transactionTypeId === "Payment"
      ),
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting Payment Bill Types", e, { Merchant: merchant });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get Payment Bill Types",
    };
  }
}

export async function getBillTypeVersion(
  merchant: string,
  billTypeId: number
): Promise<BillTypeVersionResponse> {
  const session = await getServerAuthSession();
  const merchantName = decodeURIComponent(merchant);
  const logger = create({
    method: "getPaymentBillTypeVersion",
    merchant: merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get bill type version.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting Get Merchant Payment Bill Type Version", {
    billTypeId,
  });

  try {
    const response = await fetch(
      `${process.env.CONFIG_SERVICE_BASE_URL}/api/BillType/get`,
      {
        body: JSON.stringify({
          merchant: { merchantName: merchantName },
          billType: { billTypeId: billTypeId },
          includeInActive: false,
        }),
        headers: { "Content-Type": "application/json; charset=utf-8" },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Get Payment Bill Type Version resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message:
          error ||
          "An error has occurred trying to get Payment Bill Type Version",
      };
    }

    const result: IGetMerchantBillTypeResponse = await response.json();

    if (!result.isSuccess) {
      const error = result.hasMessage
        ? result.returnMessages.join(", ")
        : "An error has occurred trying to get Payment Bill Type Version";

      logger.warn("Get Payment Bill Type Version resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    logger.info("Finished Get Merchant Payment Bill Type Version", {
      billTypeId,
    });

    return {
      isSuccessful: true,
      billTypeName: result.billType.name,
      billTypeVersion: pick(
        [
          "billTypeVersionId",
          "amount",
          "identifier1",
          "identifier2",
          "identifier3",
          "identifier4",
          "paymentsDisabled",
        ],
        result.billType.billTypeVersion
      ),
    };
  } catch (e) {
    logger.error("Error getting Payment Bill Type Version", e, {
      merchant,
      billTypeId,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "An error has occurred trying to get Payment Bill Type Version",
    };
  }
}
