"use client";

import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function CustomerDeleteLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaFlex justifyContent="center">
        <VegaSkeleton animated={true} type="image" width="60%" />
      </VegaFlex>
      <VegaCard variant="border" padding="size-20">
        <VegaFlex direction="col" alignItems="center" gap="size-16">
          <VegaSkeleton animated={true} type="image" width="90%" />
          <VegaSkeleton animated={true} />
          <VegaSkeleton animated={true} type="ellipse" />
        </VegaFlex>
      </VegaCard>
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaSkeleton animated={true} />
        <VegaSkeleton animated={true} />
      </VegaFlex>
    </VegaFlex>
  );
}
