"use client";

import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function SearchResultCardIdLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <VegaFlex direction="row" gap="size-4" alignItems="center">
      <VegaIcon icon="fa-regular fa-hashtag" color="text-secondary" />
      <VegaFont color="text-secondary">{children}</VegaFont>
    </VegaFlex>
  );
}
