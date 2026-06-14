"use client";

import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";

export function QuickActionsGroup({
  children,
  title,
}: {
  children: React.ReactNode | React.ReactNode[];
  /**
   * Optionally specify a title for the group
   */
  title?: string;
}) {
  return (
    <VegaCard padding="size-32">
      <VegaFlex gap="size-24" direction="col">
        {title ? (
          <VegaFont variant="font-h4" color="text-primary">
            {title}
          </VegaFont>
        ) : null}
        <VegaGrid gap="size-32" column={{ S: 1, M: 2, L: 3, XL: 4 }}>
          {children}
        </VegaGrid>
      </VegaFlex>
    </VegaCard>
  );
}
