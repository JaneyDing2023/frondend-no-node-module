"use client";

import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function SearchResultCardApplicationLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <VegaFlex gap="size-8" alignItems="center">
      <VegaIcon
        icon="fa-light fa-circle-nodes"
        color="text-secondary"
      ></VegaIcon>
      <VegaFont variant="font-field-label-sm" color="text-secondary">
        {children}
      </VegaFont>
    </VegaFlex>
  );
}
