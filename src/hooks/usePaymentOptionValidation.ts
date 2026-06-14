"use client";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { useFormatter } from "next-intl";
import { useCallback } from "react";
import {
  validateACHPayment,
  validateCreditPayment,
} from "./usePaymentMethodValidation";

export function usePaymentOptionValidation(
  paymentOption: PaymentOption,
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

  if (paymentOption === PaymentOption.ACH) {
    return validateACHPayment(merchantConfigValues, billAmount, formatNumber);
  } else {
    if (paymentOption === PaymentOption.Credit) {
      if (!merchantConfigValues.allowManualCardEntry) {
        return [true, "Card Manual Entry is disabled for this merchant."];
      }
    }
    return validateCreditPayment(
      merchantConfigValues,
      billAmount,
      formatNumber
    );
  }
}
