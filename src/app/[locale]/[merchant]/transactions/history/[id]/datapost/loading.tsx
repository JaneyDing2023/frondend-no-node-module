"use client";

import PageHeader from "@/components/Common/PageHeader";
import TransactionDatapostLoading from "@/components/Transaction/Datapost/TransactionDatapostLoading";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";

export default function TransactionDataPostLoading() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeader
          textPrimary="View Data Post Details"
          textSecondary="View the information that was sent and received when processing your transaction."
        />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <TransactionDatapostLoading />
      </VegaFlex>
    </>
  );
}
