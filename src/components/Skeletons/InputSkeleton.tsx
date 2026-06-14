"use client";

import { VegaFlex, VegaFont, VegaSkeleton } from "@globalpayments/vega-react";

export default function InputSkeleton({ label }: { label?: string }) {
  return (
    <VegaFlex gap="size-8" direction="col">
      {label ? <VegaFont>{label}</VegaFont> : null}
      <VegaSkeleton animated={true} type="image" height="50px" width="100%" />
    </VegaFlex>
  );
}
