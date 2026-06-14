"use client";

import {
  VegaCard,
  VegaFlex,
  VegaGrid,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function TransactionDetailLoadingContent() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaFlex gap="size-20" direction="col">
        <VegaCard padding="size-24" variant="border">
          <VegaFlex direction="col" gap="size-16">
            <VegaSkeleton animated={true} width="20%" />
            <VegaSkeleton animated={true} width="40%" />
            <VegaCard variant="border" padding={{ x: "size-24", y: "size-16" }}>
              <VegaGrid column={3} gap="size-40">
                <VegaSkeleton
                  animated={true}
                  width="100%"
                  height="50px"
                  type="image"
                />
                <VegaSkeleton
                  animated={true}
                  width="100%"
                  height="50px"
                  type="image"
                />
                <VegaSkeleton
                  animated={true}
                  width="100%"
                  height="50px"
                  type="image"
                />
              </VegaGrid>
            </VegaCard>
            <VegaCard variant="border" padding="size-24">
              <VegaSkeleton
                animated={true}
                width="100%"
                height="30px"
                type="image"
              />
            </VegaCard>
            <VegaCard variant="border" padding="size-24">
              <VegaSkeleton
                animated={true}
                width="100%"
                height="120px"
                type="image"
              />
            </VegaCard>
            <VegaCard variant="border" padding="size-24">
              <VegaSkeleton
                animated={true}
                width="100%"
                height="30px"
                type="image"
              />
            </VegaCard>
            <VegaCard variant="border" padding="size-24">
              <VegaSkeleton
                animated={true}
                width="100%"
                height="30px"
                type="image"
              />
            </VegaCard>
            <VegaCard variant="border" padding="size-24">
              <VegaSkeleton
                animated={true}
                width="100%"
                height="60px"
                type="image"
              />
            </VegaCard>
          </VegaFlex>
        </VegaCard>
        <VegaFlex justifyContent="space-between" gap="size-12">
          <VegaSkeleton
            animated={true}
            width="100px"
            height="40px"
            type="ellipse"
          />
          <VegaSkeleton
            animated={true}
            width="243px"
            height="40px"
            type="ellipse"
          />
        </VegaFlex>
      </VegaFlex>
    </VegaFlex>
  );
}
