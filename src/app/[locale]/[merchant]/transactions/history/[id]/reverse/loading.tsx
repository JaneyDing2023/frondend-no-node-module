"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import TransactionReversalContentLoading from "@/components/Transaction/Reversal/TransactionReversalContentLoading";
import { VegaBox } from "@globalpayments/vega-react";

export default function ReverseLoading() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <TransactionReversalContentLoading />
    </>
  );
}
