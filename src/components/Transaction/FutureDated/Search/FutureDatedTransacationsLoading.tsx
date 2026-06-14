"use client";

import PageHeader from "@/components/Common/PageHeader";
import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function FutureDatedTransactionsLoading() {
  return (
    <VegaCard padding="size-32">
      <VegaFlex gap="size-24" direction="col">
        <VegaFlex
          gap="size-16"
          justifyContent="space-between"
          alignItems="center"
        >
          <PageHeader
            textPrimary="Search Future Dated Payments"
            textSecondary="Search future dated payments by first name, last name or payment ID, or make an advanced search."
            variant="font-h5"
          />
        </VegaFlex>
        <VegaCard padding="size-24" backgroundColor="bg-page">
          <VegaFlex gap="size-24" direction="col">
            <VegaFlex gap="size-16" alignItems="center">
              <VegaSkeleton
                animated={true}
                height="50px"
                type="image"
                width="100%"
              />
              <VegaSkeleton
                animated={true}
                height="32px"
                type="ellipse"
                width="32px"
              />
            </VegaFlex>
            <VegaFlex direction="col" gap="size-20">
              <VegaSkeleton
                animated={true}
                height="140px"
                type="image"
                width="100%"
              />
              <VegaSkeleton
                animated={true}
                height="140px"
                type="image"
                width="100%"
              />
              <VegaSkeleton
                animated={true}
                height="140px"
                type="image"
                width="100%"
              />
              <VegaSkeleton
                animated={true}
                height="140px"
                type="image"
                width="100%"
              />
              <VegaSkeleton
                animated={true}
                height="140px"
                type="image"
                width="100%"
              />
            </VegaFlex>
          </VegaFlex>
        </VegaCard>
        <VegaFlex gap="size-16" alignItems="center" justifyContent="center">
          <VegaSkeleton
            animated={true}
            height="32px"
            type="image"
            width="60%"
          />
        </VegaFlex>
      </VegaFlex>
    </VegaCard>
  );
}
