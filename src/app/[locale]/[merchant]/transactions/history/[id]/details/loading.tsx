"use client";

import PageHeader from "@/components/Common/PageHeader";
import TransactionDetailLoadingContent from "@/components/Transaction/Details/TransactionDetailLoading";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";

export default function TransactionDetailsLoading() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeader
          textPrimary="View Transaction"
          textSecondary="View a transaction and take actions."
        />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <TransactionDetailLoadingContent />
      </VegaFlex>
    </>
  );
}
