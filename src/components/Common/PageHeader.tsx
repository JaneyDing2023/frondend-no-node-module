"use client";

import { ResponsiveType, TypographyTokenType } from "@globalpayments/vega";
import { VegaFlex, VegaFont } from "@globalpayments/vega-react";

export default function PageHeader({
  textPrimary,
  textSecondary,
  variant,
}: {
  textPrimary: string;
  textSecondary: string;
  variant?: ResponsiveType<TypographyTokenType>;
}) {
  return (
    <VegaFlex direction="row" gap="size-12">
      <VegaFlex direction="col" gap="size-4">
        <VegaFont variant={variant || "font-h4"} color="text-primary">
          {textPrimary}
        </VegaFont>
        <VegaFont variant="font-p2-short" color="text-secondary">
          {textSecondary}
        </VegaFont>
      </VegaFlex>
    </VegaFlex>
  );
}
