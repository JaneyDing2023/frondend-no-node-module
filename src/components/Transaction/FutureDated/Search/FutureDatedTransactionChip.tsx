"use client";

import { VegaChip } from "@globalpayments/vega-react";
import { useMemo } from "react";

export default function FutureDatedTransactionChip({
  isCancelled,
  isSuccessful,
  attempts,
}: {
  isCancelled: boolean;
  isSuccessful: boolean;
  attempts: number;
}) {
  const chipText = useMemo(() => {
    if (isCancelled) {
      return "Deleted";
    } else if (isSuccessful) {
      return "Successful";
    } else if (!isSuccessful && attempts === 3) {
      return "Failed";
    } else {
      return "Pending";
    }
  }, [attempts, isCancelled, isSuccessful]);
  const chipBg = useMemo(() => {
    if (isCancelled) {
      return "bg-status-info";
    } else if (isSuccessful) {
      return "bg-accent1-secondary";
    } else if (!isSuccessful && attempts === 3) {
      return "bg-accent6-tertiary";
    } else {
      return "bg-accent3-secondary";
    }
  }, [attempts, isCancelled, isSuccessful]);

  return (
    <VegaChip
      bgColor={chipBg}
      text={chipText}
      textColor="text-secondary"
      size="small"
    ></VegaChip>
  );
}
