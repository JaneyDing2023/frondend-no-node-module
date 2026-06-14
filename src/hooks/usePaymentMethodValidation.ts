"use client";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { useFormatter } from "next-intl";
import { useCallback } from "react";

const validationMessage =
  "This card can't be used because the merchant does not accept {paymentMethod} payments.";

export const validateACHPayment = (
  merchantConfigValues: IMerchantPaymentConfiguration,
  billAmount: number,
  formatNumber: (input: number) => string
): [boolean, string] => {
  if (!merchantConfigValues.allowAch) {
    return [true, "Payment Method disabled by merchant"];
  }

  if (
    !isAmountInRange(
      merchantConfigValues.minACHPaymentAmount,
      merchantConfigValues.maxACHPaymentAmount,
      billAmount
    )
  ) {
    return [
      true,
      `Only valid for ACH transactions between ${formatNumber(
        merchantConfigValues.minACHPaymentAmount
      )}-${formatNumber(merchantConfigValues.maxACHPaymentAmount)}`,
    ];
  }

  return [false, ""];
};

export const validateCreditPayment = (
  merchantConfigValues: IMerchantPaymentConfiguration,
  billAmount: number,
  formatNumber: (input: number) => string
): [boolean, string] => {
  if (!merchantConfigValues.allowCredit) {
    return [true, "Payment Method disabled by merchant"];
  }

  if (
    !isAmountInRange(
      merchantConfigValues.minCreditPaymentAmount,
      merchantConfigValues.maxCreditPaymentAmount,
      billAmount
    )
  ) {
    return [
      true,
      `Only valid for Credit transactions between ${formatNumber(
        merchantConfigValues.minCreditPaymentAmount
      )}-${formatNumber(merchantConfigValues.maxCreditPaymentAmount)}`,
    ];
  }

  return [false, ""];
};

const isAmountInRange = (
  min: number,
  max: number,
  billAmount?: number
): boolean => {
  const amount = billAmount ?? 0;
  return amount >= min && amount <= max;
};

export function usePaymentMethodValidation(
  paymentMethod: PaymentMethod,
  merchantConfigValues: IMerchantPaymentConfiguration,
  billAmount: number
): [boolean, string] {
  const format = useFormatter();

  const formatNumber = useCallback(
    (input: number) => {
      return format.number(input, { style: "currency", currency: "USD" });
    },
    [format]
  );

  if (
    paymentMethod === PaymentMethod.ACH ||
    paymentMethod === PaymentMethod.ECheck
  ) {
    return validateACHPayment(merchantConfigValues, billAmount, formatNumber);
  } else {
    const [hasError, errorMessage] = validateCreditPayment(
      merchantConfigValues,
      billAmount,
      formatNumber
    );

    if (hasError) {
      return [hasError, errorMessage];
    }

    switch (paymentMethod) {
      case PaymentMethod.MastercardCredit:
      case PaymentMethod.MastercardDebit:
        if (!merchantConfigValues.masterCardIsAccepted) {
          return [
            true,
            validationMessage.replace("{paymentMethod}", "MasterCard credit"),
          ];
        }
        break;
      case PaymentMethod.VISACredit:
      case PaymentMethod.VisaDebit:
        if (!merchantConfigValues.visaIsAccepted) {
          return [
            true,
            validationMessage.replace("{paymentMethod}", "VISA credit"),
          ];
        }
        break;
      case PaymentMethod.DiscoverCredit:
      case PaymentMethod.DiscoverDebit:
        if (!merchantConfigValues.discoverIsAccepted) {
          return [
            true,
            validationMessage.replace("{paymentMethod}", "Discover credit"),
          ];
        }
        break;
      case PaymentMethod.AmericanExpressCredit:
      case PaymentMethod.AmericanExpressDebit:
        if (!merchantConfigValues.americanExpressIsAccepted) {
          return [
            true,
            validationMessage.replace(
              "{paymentMethod}",
              "AmericanExpress credit"
            ),
          ];
        }
        break;
    }
  }

  return [false, ""];
}
