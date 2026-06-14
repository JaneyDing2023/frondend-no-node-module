"use client";

import { VegaBox, VegaFlex } from "@globalpayments/vega-react";
import PageHeader from "../Common/PageHeader";
import { ReactNode } from "react";

export default function BillSearchHeader({
  children,
}: {
  children: ReactNode | ReactNode[];
}) {
  return (
    <VegaFlex direction="col" gap="size-32">
      <VegaBox>
        <PageHeader
          textPrimary="Manage Bills"
          textSecondary="Find and manage outstanding bills within the system."
        />
      </VegaBox>
      {children}
    </VegaFlex>
  );
}
