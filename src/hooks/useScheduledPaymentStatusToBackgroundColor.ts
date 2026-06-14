import { BackgroundColorsTokenType } from "@globalpayments/vega";
import { useMemo } from "react";

export function useScheduledPaymentStatusToBackgroundColor(
  status?: string
): BackgroundColorsTokenType {
  return useMemo(() => {
    switch (status) {
      case "Active":
        return "bg-accent1-secondary";
      case "Stopped":
        return "bg-danger-tertiary-hover";
      case "Completed":
        return "bg-accent2-tertiary";
      default:
        return "bg-chip";
    }
  }, [status]);
}
