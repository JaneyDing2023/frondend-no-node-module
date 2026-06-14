import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { useMemo } from "react";

export function usePaymentPlanTypeToName(
  paymentPlanType?: PaymentPlanType,
  recurringPaymentReplacementText?: string
) {
  return useMemo(() => {
    switch (paymentPlanType) {
      case PaymentPlanType.PaymentPlan:
        return "Payment Plan";
      case PaymentPlanType.RecurringPayment:
        return recurringPaymentReplacementText || "Recurring Payment";
      case PaymentPlanType.RecurringPaymentBillLookup:
        return "Recurring Payment Bill Lookup";
      default:
        return "Unknown";
    }
  }, [paymentPlanType, recurringPaymentReplacementText]);
}
