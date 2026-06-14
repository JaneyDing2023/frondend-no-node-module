"use client";

import { useTransactionTypeToBackgroundColor } from "@/hooks/useTransactionTypeToBackgroundColor";
import { useTransactionTypeToNames } from "@/hooks/useTransactionTypeToNames";
import { TransactionType } from "@/types/enums/TransactionType";
import { VegaChip } from "@globalpayments/vega-react";

export default function TransactionTypeChip({
  type,
}: {
  type?: TransactionType;
}) {
  const chipText = useTransactionTypeToNames(type);
  const chipBg = useTransactionTypeToBackgroundColor(type);

  return (
    <VegaChip
      bgColor={chipBg}
      text={chipText}
      textColor="text-secondary"
      size="small"
    ></VegaChip>
  );
}
