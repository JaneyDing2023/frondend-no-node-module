"use client";

import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function SearchResultCardPaymentPlanScheduleTypeLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <VegaFlex gap="size-8" alignItems="center">
      <VegaIcon
        icon="fa-light fa-calendar-clock"
        color="text-secondary"
      ></VegaIcon>
      <VegaFont variant="font-field-label-sm" color="text-secondary">
        {children}
      </VegaFont>
    </VegaFlex>
  );
}
