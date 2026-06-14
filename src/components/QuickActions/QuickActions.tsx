"use client";

import PageHeader from "@/components/Common/PageHeader";
import { VegaFlex } from "@globalpayments/vega-react";

export default function QuickActions({
  children,
}: {
  children: React.ReactNode | React.ReactNode[];
}) {
  return (
    <VegaFlex direction="col" gap="size-32">
      <PageHeader
        textPrimary="Quick Actions"
        textSecondary="Select a quick action to jump back in quickly."
      />
      <VegaFlex direction="col" gap="size-32">
        {children}
      </VegaFlex>
    </VegaFlex>
  );
}
