import { CardStateInformation } from "@/types/CardStateInformation";
import { useMemo } from "react";

export function useCardStateInformation(value: boolean): CardStateInformation {
  return useMemo(() => {
    return value
      ? {
          title: "Card Present",
          description:
            "The physical card is available, and you verify the card belongs to this customer.",
        }
      : {
          title: "Card Not Present",
          description:
            "The physical card is not available, so we'll need to gather more security information.",
        };
  }, [value]);
}
