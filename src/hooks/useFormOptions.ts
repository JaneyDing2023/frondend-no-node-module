import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { useMemo } from "react";

export function useFormOptions(
  allowPaymentPlans: boolean,
  allowRecurringPayments: boolean,
  recurringPaymentReplacementText?: string
) {
  return useMemo(
    () =>
      [
        {
          id: PaymentPlanType.PaymentPlan.toString(),
          displayName: "Payment Plan",
        },
        {
          id: PaymentPlanType.RecurringPayment.toString(),
          displayName: recurringPaymentReplacementText || "Recurring Payment",
        },
      ]
        .filter(
          (x) =>
            (x.id === PaymentPlanType.PaymentPlan.toString() &&
              allowPaymentPlans) ||
            x.id !== PaymentPlanType.PaymentPlan.toString()
        )
        .filter(
          (x) =>
            (x.id === PaymentPlanType.RecurringPayment.toString() &&
              allowRecurringPayments) ||
            x.id !== PaymentPlanType.RecurringPayment.toString()
        ),
    [allowPaymentPlans, allowRecurringPayments, recurringPaymentReplacementText]
  );
}
