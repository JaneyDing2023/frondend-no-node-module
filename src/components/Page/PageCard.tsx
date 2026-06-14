"use client";

import { VegaCard, VegaFlex, VegaFont } from "@globalpayments/vega-react";
import { PageCardProps } from "./PageCard.types";

export default function PageCard(props: PageCardProps) {
  const {
    header,
    subHeader,
    headerVariant,
    subHeaderVariant,
    children,
    ...cardProps
  } = props;
  return (
    <VegaCard padding="size-24" {...cardProps}>
      <VegaFlex direction="col" gap="size-16">
        <VegaFlex direction="col">
          <VegaFont variant={headerVariant || "font-h4"} color="text-primary">
            {header}
          </VegaFont>
          {subHeader ? (
            <VegaFont
              variant={subHeaderVariant || "font-p2-short"}
              color="text-secondary"
            >
              {subHeader}
            </VegaFont>
          ) : null}
        </VegaFlex>
        {children}
      </VegaFlex>
    </VegaCard>
  );
}
