"use client";

import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function CustomerAccountDisplayLoading() {
  return (
    <VegaFlex direction="col" gap="size-32">
      <VegaCard variant="border" padding="size-32">
        <VegaFlex direction="col" gap="size-12">
          <VegaSkeleton animated={true} width="30%" />
          <VegaSkeleton animated={true} type="image" width="100%" />
        </VegaFlex>
      </VegaCard>
      <VegaCard variant="border" padding="size-32">
        <VegaFlex direction="col" gap="size-12">
          <VegaSkeleton animated={true} width="30%" />
          <VegaSkeleton animated={true} type="image" width="100%" />
        </VegaFlex>
      </VegaCard>
      <VegaCard variant="border" padding="size-32">
        <VegaFlex direction="col" gap="size-12">
          <VegaSkeleton animated={true} width="30%" />
          <VegaSkeleton animated={true} type="image" width="100%" />
        </VegaFlex>
      </VegaCard>
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaSkeleton animated={true} />
        <VegaSkeleton animated={true} />
      </VegaFlex>
    </VegaFlex>
  );
}
