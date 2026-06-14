"use client";

import {
  VegaBox,
  VegaFlex,
  VegaFont,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function PhoneInputSkeleton({ label }: { label: string }) {
  return (
    <VegaFlex gap="size-8" direction="col">
      <VegaFont>{label}</VegaFont>
      <VegaFlex gap="size-12">
        <VegaBox maxHeight="50px">
          <VegaSkeleton
            animated={true}
            type="image"
            height="50px"
            width="104px"
          />
        </VegaBox>
        <VegaSkeleton animated={true} type="image" height="50px" width="100%" />
      </VegaFlex>
    </VegaFlex>
  );
}
