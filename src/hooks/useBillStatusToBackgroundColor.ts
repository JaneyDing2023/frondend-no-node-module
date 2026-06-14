import { BillStatus } from "@/types/Bill.types";
import { BackgroundColorsTokenType } from "@globalpayments/vega";
import { useMemo } from "react";

export function useBillStatusToBackgroundColor(
  billStatus?: BillStatus
): BackgroundColorsTokenType {
  return useMemo(() => {
    switch (billStatus) {
      case BillStatus.OverPaid:
        return "bg-accent3-secondary";
      case BillStatus.Paid:
        return "bg-accent1-secondary";
      case BillStatus.PartiallyPaid:
        return "bg-accent2-tertiary";
      case BillStatus.SplitPartial:
        return "bg-accent2-tertiary";
      case BillStatus.Unpaid:
        return "bg-accent6-tertiary";
      default:
        return "bg-chip";
    }
  }, [billStatus]);
}
