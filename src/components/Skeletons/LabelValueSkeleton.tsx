"use client";

import { VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function LabelValueSkeleton() {
  return (
    <VegaFlex gap="size-8" direction="col">
      <VegaSkeleton animated={true} type="image" height="24px" width="30%" />
      <VegaSkeleton animated={true} type="image" height="24px" width="50%" />
    </VegaFlex>
  );
}
