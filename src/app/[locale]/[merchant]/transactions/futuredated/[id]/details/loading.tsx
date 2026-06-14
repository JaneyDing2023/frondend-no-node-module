"use client";

import TransactionDetailLoadingContent from "@/components/Transaction/Details/TransactionDetailLoading";
import { VegaFlex } from "@globalpayments/vega-react";

export default function FutureDatedTransactionDetailsLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <TransactionDetailLoadingContent />
    </VegaFlex>
  );
}
