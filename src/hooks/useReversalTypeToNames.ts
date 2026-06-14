import { ReversalType } from "@/types/enums/ReversalType";
import { useMemo } from "react";

export function useReversalTypeToNames(reversalType?: ReversalType) {
  return useMemo(() => {
    switch (reversalType) {
      case ReversalType.None:
        return "None";
      case ReversalType.Return:
        return "Refund";
      case ReversalType.Void:
        return "Void";
      default:
        return "Unknown";
    }
  }, [reversalType]);
}
