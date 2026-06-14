import { TransactionType } from "@/types/enums/TransactionType";
import { useMemo } from "react";

export function useTransactionTypeToNames(transactionType?: TransactionType) {
  return useMemo(() => {
    switch (transactionType) {
      case TransactionType.Payment:
        return "Payment";
      case TransactionType.Reversal:
        return "Reversal (Payment)";
      case TransactionType.Return:
        return "Return (Payment)";
      case TransactionType.Disbursement:
        return "Disbursement";
      case TransactionType.DisbursementReversal:
        return "Reversal (Disbursement)";
      case TransactionType.DisbursementReturn:
        return "Return (Disbursement)";
      case TransactionType.VoidofRefund:
        return "Void of Refund";
      default:
        return "Unknown";
    }
  }, [transactionType]);
}
