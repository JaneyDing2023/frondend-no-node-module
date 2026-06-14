"use client";

import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function DeactivateApiCredentialsLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaCard variant="border" padding="size-24">
        <VegaFlex direction="col" alignItems="center" gap="size-16">
          <VegaSkeleton animated={true} />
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
