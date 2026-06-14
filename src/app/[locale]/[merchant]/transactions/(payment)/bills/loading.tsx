"use client";

import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function BillsLoadingPage() {
  return (
    <VegaFlex gap="size-24" direction="col">
      <VegaCard padding="size-24" backgroundColor="bg-page">
        <VegaFlex direction="col" gap="size-20" alignItems="end">
          <VegaSkeleton
            animated={true}
            height="140px"
            type="image"
            width="100%"
          />
          <VegaSkeleton
            animated={true}
            height="32px"
            type="ellipse"
            width="277px"
          />
        </VegaFlex>
      </VegaCard>
      <VegaFlex direction="row" justifyContent="end" gap="size-8">
        <VegaSkeleton
          animated={true}
          height="40px"
          type="ellipse"
          width="126px"
        />
        <VegaSkeleton
          animated={true}
          height="40px"
          type="ellipse"
          width="103px"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
