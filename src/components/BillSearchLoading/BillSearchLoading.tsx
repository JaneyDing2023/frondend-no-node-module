"use client";

import { VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function BillSearchLoading() {
  return (
    <>
      <VegaFlex direction="col" gap="size-20">
        <VegaSkeleton
          animated={true}
          height="140px"
          type="image"
          width="100%"
        />
        <VegaSkeleton
          animated={true}
          height="140px"
          type="image"
          width="100%"
        />
        <VegaSkeleton
          animated={true}
          height="140px"
          type="image"
          width="100%"
        />
        <VegaSkeleton
          animated={true}
          height="140px"
          type="image"
          width="100%"
        />
        <VegaSkeleton
          animated={true}
          height="140px"
          type="image"
          width="100%"
        />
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
