"use client";

import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function CustomerSearchLoading() {
  return (
    <>
      <VegaFlex gap="size-16" direction="col">
        <VegaCard variant="border" style={{ overflow: "hidden" }}>
          <VegaSkeleton type="table" animated={true} />
        </VegaCard>
      </VegaFlex>
      <VegaFlex justifyContent="center">
        <VegaSkeleton
          animated={true}
          type="ellipse"
          height="40px"
          width="600px"
        />
      </VegaFlex>
    </>
  );
}
