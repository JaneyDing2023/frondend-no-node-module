"use client";

import { VegaButtonCircle, VegaCard, VegaFlex } from "@globalpayments/vega-react";
import PageHeader from "../PageHeader";
import { ContentPageProps } from "./ContentPage.types";

export default function ContentPage({
  header,
  subHeader,
  variant,
  buttonToolTip,
  onBackClick,
  children,
}: ContentPageProps) {
  return (
    <VegaFlex gap="size-32" direction="col">
      <VegaFlex gap="size-12" alignItems="center">
        {onBackClick ? (
          <VegaButtonCircle
            title={buttonToolTip ?? ""}
            variant="secondary"
            icon="fa-regular fa-arrow-left"
            onVegaClick={onBackClick}
          />
        ) : null}
        <PageHeader
          textPrimary={header}
          textSecondary={subHeader}
          variant={variant}
        />
      </VegaFlex>
      <VegaCard padding="size-32">
        <VegaFlex direction="col" gap="size-20">
          {children}
        </VegaFlex>
      </VegaCard>
    </VegaFlex>
  );
}
