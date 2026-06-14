"use client";

import { GapType, ResponsiveType } from "@globalpayments/vega";
import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";

export default function CardDetail({
  textPrimary,
  textSecondary,
  icon,
  outerFlexGap,
}: {
  textPrimary: string;
  textSecondary: string;
  icon?: string;
  outerFlexGap?: ResponsiveType<GapType>;
}) {
  return (
    <VegaFlex direction="col" gap={outerFlexGap ? outerFlexGap : "size-8"}>
      <VegaFont color="text-primary" variant="font-field-label-em">
        {textPrimary}
      </VegaFont>
      <VegaFlex alignItems="center" gap="size-8">
        {icon ? <VegaIcon icon={icon} size="size-16" /> : null}
        <VegaFont color="text-primary" variant="font-field-value">
          {textSecondary}
        </VegaFont>
      </VegaFlex>
    </VegaFlex>
  );
}
