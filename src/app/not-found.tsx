"use client";

import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";

export default function PageNotFound() {
  return (
    <VegaFlex gap="size-16" direction="col">
      <VegaCard padding="size-48" variant="border">
        <VegaFlex gap="size-16" direction="col" alignItems="center">
          <VegaFont variant="font-h2" color="text-primary" as="h2">
            Page not found!
          </VegaFont>
          <VegaIcon
            color="text-accent9-primary"
            icon="fa-solid fa-triangle-exclamation"
            size="size-48"
          />
        </VegaFlex>
      </VegaCard>
    </VegaFlex>
  );
}
