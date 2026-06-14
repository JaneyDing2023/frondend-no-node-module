import { usePaymentPlanAuthorizationTypeToName } from "@/hooks/usePaymentPlanAuthorizationTypeToName";
import { PaymentPlanAuthorizationType } from "@/types/enums/PaymentPlanAuthorizationType";
import { useMemo } from "react";

export function usePaymentPlanAuthorizationNames() {
  const existing = usePaymentPlanAuthorizationTypeToName(
    PaymentPlanAuthorizationType.Existing
  );
  const print = usePaymentPlanAuthorizationTypeToName(
    PaymentPlanAuthorizationType.Print
  );
  const recording = usePaymentPlanAuthorizationTypeToName(
    PaymentPlanAuthorizationType.Recording
  );

  return useMemo(
    () => ({
      existing,
      print,
      recording,
    }),
    [existing, print, recording]
  );
}
