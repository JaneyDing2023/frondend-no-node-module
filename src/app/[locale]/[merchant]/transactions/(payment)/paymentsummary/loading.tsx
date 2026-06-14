"use client";

import PageHeader from "@/components/Common/PageHeader";
import { VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function PaymentSummaryLoading() {
  return (
    <VegaFlex direction="col" gap="size-32">
      <PageHeader
        textPrimary="Payment Summary"
        textSecondary="View an itemized bill, and manually or automatically enter customer info."
      />
      <VegaFlex gap="size-32">
        <VegaSkeleton animated={true} height="200px" type="image" width="65%" />
        <VegaSkeleton animated={true} height="200px" type="image" width="35%" />
      </VegaFlex>
    </VegaFlex>
  );
}
