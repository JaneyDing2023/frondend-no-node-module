"use client";

import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function ScheduledPaymentPlanTypeCardLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <VegaFlex gap="size-8" alignItems="center">
      <VegaIcon icon="fa-light fa-money-check" color="text-secondary" />
      <VegaFont variant="font-footnote1-short" color="text-secondary">
        {children}
      </VegaFont>
    </VegaFlex>
  );
}
