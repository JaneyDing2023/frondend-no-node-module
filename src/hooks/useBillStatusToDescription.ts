import { BillStatus } from "@/types/Bill.types";
import { useMemo } from "react";

export function useBillStatusToDescription(billStatus?: BillStatus) {
  return useMemo(() => {
    switch (billStatus) {
      case BillStatus.OverPaid:
        return "Bill has been paid more than the amount due and has extra credit.";
      case BillStatus.Paid:
        return "Bill has no amount left to pay.";
      case BillStatus.PartiallyPaid:
        return "Bill has been paid in part, but has an amount left to pay.";
      case BillStatus.SplitPartial:
        return "Bill has been split, but has an amount left to pay.";
      case BillStatus.Unpaid:
        return "Bill has the full amount left to pay.";
      default:
        return "Unknown bill status.";
    }
  }, [billStatus]);
}
