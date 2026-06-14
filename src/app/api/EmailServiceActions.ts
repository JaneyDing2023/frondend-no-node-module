"use server";
import { getMerchantFromAddressConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { processErrorResponse } from "@/app/api/ResponseHelpers";
import {
  EmailAddress,
  EmailAttachment,
  EmailServiceRequest,
} from "@/types/EmailService";
import { create } from "../../../logger";
import { getServerAuthSession } from "../[locale]/auth/configuration";

async function sendEmail(
  to: string,
  from: EmailAddress,
  subject: string,
  attachments: EmailAttachment[],
  plainTextContent: string,
  merchantName: string
) {
  const session = await getServerAuthSession();
  const logger = create({
    method: "sendEmail",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to send email.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Sending email.");

  const toEmails = to.split(";").map((x) => {
    return <EmailAddress>{
      email: x.trim(),
      displayName: "",
    };
  });

  const emailRequest: EmailServiceRequest = {
    from: from,
    to: toEmails,
    subject: subject,
    plainTextContent: plainTextContent,
    attachments: attachments,
  };

  try {
    const response = await fetch(
      `${process.env.EMAIL_SERVICE_BASE_URL}/send/`,
      {
        body: JSON.stringify(emailRequest),
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Sending email resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }
    logger.info("Completed sending email.");
    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error while attempting to send email.", e);
    return {
      isSuccessful: false,
      message:
        e instanceof Error ? e.message : "Error occurred while to send email.",
    };
  }
}

export async function sendReceiptEmail(
  to: string,
  attachments: EmailAttachment[],
  merchantName: string,
  transactionId: number,
  emailBody: string
) {
  const session = await getServerAuthSession();
  const logger = create({
    method: "sendReceiptEmail",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to send receipt email.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Sending receipt email.");

  const response = await getMerchantFromAddressConfiguration(merchantName);

  if (response.isSuccessful) {
    const displayName =
      response.merchantFriendlyName ?? decodeURIComponent(merchantName);
    return await sendEmail(
      to,
      {
        email: response.merchantConfigValues.fromEmailAddress,
        displayName: displayName,
      },
      `Receipt for ${displayName} Transaction ID ${transactionId}`,
      attachments,
      emailBody,
      merchantName
    );
  } else {
    return {
      isSuccessful: false,
      message: response.message,
    };
  }
}

export async function sendPrePrintContractEmail(
  to: string,
  planType: string,
  merchantName: string,
  attachments?: EmailAttachment[]
) {
  const session = await getServerAuthSession();
  const logger = create({
    method: "sendPrePrintContractEmail",
    merchantName,
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to send pre-print contract email.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Sending pre-print contract email.");

  const response = await getMerchantFromAddressConfiguration(merchantName);

  if (response.isSuccessful) {
    const displayName =
      response.merchantFriendlyName ?? decodeURIComponent(merchantName);
    return await sendEmail(
      to,
      {
        email: response.merchantConfigValues.fromEmailAddress,
        displayName: displayName,
      },
      `${planType} contract`,
      attachments ?? [],
      `Attached is the contract for your ${planType}`,
      merchantName
    );
  } else {
    return {
      isSuccessful: false,
      message: response.message,
    };
  }
}
