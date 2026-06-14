"use client";

import { VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function PageHeaderLoading() {
  return (
    <VegaFlex direction="col" gap="size-4">
      <VegaSkeleton animated={true} type="image" height="36px" />
      <VegaSkeleton animated={true} type="image" width="40%" height="22px" />
    </VegaFlex>
  );
}
