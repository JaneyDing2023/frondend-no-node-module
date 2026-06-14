import { TransactionType } from "@/types/enums/TransactionType";
import { BackgroundColorsTokenType } from "@globalpayments/vega";
import { useMemo } from "react";

export function useTransactionTypeToBackgroundColor(
  transactionType?: TransactionType
): BackgroundColorsTokenType {
  return useMemo(() => {
    switch (transactionType) {
      case TransactionType.Payment:
      case TransactionType.Disbursement:
        return "bg-accent1-secondary";
      case TransactionType.Reversal:
      case TransactionType.DisbursementReversal:
      case TransactionType.DisbursementReturn:
      case TransactionType.Return:
        return "bg-action-quaternary";
      case TransactionType.VoidofRefund:
        return "bg-accent2-tertiary";
      default:
        return "bg-chip";
    }
  }, [transactionType]);
}
