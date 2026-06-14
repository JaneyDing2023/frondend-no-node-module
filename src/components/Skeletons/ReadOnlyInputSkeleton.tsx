"use client";

import { VegaFlex, VegaFont, VegaSkeleton } from "@globalpayments/vega-react";

export default function ReadOnlyInputSkeleton({ label }: { label: string }) {
  return (
    <VegaFlex gap="size-8" direction="col">
      <VegaFont variant="font-field-label-em">{label}</VegaFont>
      <VegaSkeleton animated={true} type="image" height="24px" width="100%" />
    </VegaFlex>
  );
}
