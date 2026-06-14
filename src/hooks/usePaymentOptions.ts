import { SelectSourceItem } from "@globalpayments/vega";
import { useMemo } from "react";

const paymentTypeOptions: SelectSourceItem[] = [
  {
    id: "Credit",
    displayName: "Credit",
  },
  {
    id: "ACH",
    displayName: "ACH",
  },
];

export function usePaymentOptions(
  achIsAccepted: boolean,
  creditIsAccepted: boolean
) {
  return useMemo(
    () =>
      paymentTypeOptions
        .filter((x) => (x.id === "ACH" && achIsAccepted) || x.id !== "ACH")
        .filter(
          (x) => (x.id === "Credit" && creditIsAccepted) || x.id !== "Credit"
        ),
    [achIsAccepted, creditIsAccepted]
  );
}
