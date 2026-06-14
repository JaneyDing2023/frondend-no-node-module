"use client";

import PageHeader from "@/components/Common/PageHeader";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function ApiCredentialSearchHeader({
  children,
}: {
  children: ReactNode | ReactNode[];
}) {
  return (
    <VegaFlex direction="col" gap="size-32">
      <VegaBox>
        <PageHeader
          textPrimary="API Credentials"
          textSecondary="Find and manage API credentials."
        />
      </VegaBox>
      {children}
    </VegaFlex>
  );
}
