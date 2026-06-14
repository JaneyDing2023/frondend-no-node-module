"use client";

import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function SearchResultCardDateLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <VegaFlex gap="size-8" alignItems="center">
      <VegaIcon icon="fa-sharp fa-light fa-clock-four" color="text-secondary" />
      <VegaFont variant="font-footnote1-short" color="text-secondary">
        {children}
      </VegaFont>
    </VegaFlex>
  );
}
