import { BillStatus } from "@/types/Bill.types";
import { useMemo } from "react";

export function useBillStatusToWords(billStatus?: BillStatus) {
  return useMemo(() => {
    switch (billStatus) {
      case BillStatus.OverPaid:
        return "Overpaid";
      case BillStatus.Paid:
        return "Paid";
      case BillStatus.PartiallyPaid:
        return "Partial";
      case BillStatus.SplitPartial:
        return "Split";
      case BillStatus.Unpaid:
        return "Unpaid";
      default:
        return "Unknown";
    }
  }, [billStatus]);
}
