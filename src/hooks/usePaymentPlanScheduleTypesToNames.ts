import { PaymentPlanScheduleType } from "@/types/enums/PaymentPlanScheduleType";
import { useMemo } from "react";

export function usePaymentPlanScheduleTypeToNames(
  type?: PaymentPlanScheduleType
) {
  return useMemo(() => {
    switch (type) {
      case PaymentPlanScheduleType.Annually:
        return "Annually";
      case PaymentPlanScheduleType.Monthly:
        return "Monthly";
      case PaymentPlanScheduleType.Weekly:
        return "Weekly";
      case PaymentPlanScheduleType.BiWeekly:
        return "Bi-Weekly";
      case PaymentPlanScheduleType.SemiMonthly:
        return "Semi-Monthly";
      case PaymentPlanScheduleType.BiMonthly:
        return "Bi-Monthly";
      case PaymentPlanScheduleType.Quarterly:
        return "Quarterly";
      case PaymentPlanScheduleType.SemiAnnually:
        return "Semi-Annually";
      case PaymentPlanScheduleType.Unassigned:
        return "Unassigned";
      default:
        return "Unknown";
    }
  }, [type]);
}
