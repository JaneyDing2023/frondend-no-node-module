import { PaymentPlanAuthorizationType } from "@/types/enums/PaymentPlanAuthorizationType";
import { useMemo } from "react";

export function usePaymentPlanAuthorizationTypeToName(
  paymentPlanAuthorizationType?: PaymentPlanAuthorizationType
) {
  return useMemo(() => {
    switch (paymentPlanAuthorizationType) {
      case PaymentPlanAuthorizationType.Existing:
        return "Signed contract already in place";
      case PaymentPlanAuthorizationType.Print:
        return "Need to print contract for signing";
      case PaymentPlanAuthorizationType.Recording:
        return "Recorded telephone call in place";
      default:
        return "Unknown";
    }
  }, [paymentPlanAuthorizationType]);
}
