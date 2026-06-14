"use client";

import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaGrid,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function TransactionReversalContentLoading() {
  return (
    <VegaCard padding="size-20">
      <VegaFlex direction="col" gap="size-20">
        <VegaFlex direction="col" gap="size-20">
          <VegaBox padding={{ x: "size-112" }}>
            <VegaSkeleton
              animated={true}
              type="image"
              height="78px"
              width="100%"
            />
          </VegaBox>
          <VegaCard variant="border" padding="size-20">
            <VegaFlex direction="col" gap="size-4">
              <VegaSkeleton animated={true} type="image" height="28px" />
              <VegaSkeleton
                animated={true}
                type="image"
                width="40%"
                height="18px"
              />
            </VegaFlex>
            <VegaGrid column={2} gap="size-20">
              <VegaBox alignSelf="center">
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="24px"
                  width="60%"
                />
              </VegaBox>
              <VegaSkeleton
                animated={true}
                type="image"
                height="50px"
                width="100%"
              />
              <VegaBox alignSelf="center">
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="24px"
                  width="60%"
                />
              </VegaBox>
              <VegaSkeleton
                animated={true}
                type="image"
                height="50px"
                width="100%"
              />
              <VegaBox alignSelf="center">
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="24px"
                  width="60%"
                />
              </VegaBox>
              <VegaSkeleton
                animated={true}
                type="image"
                height="24px"
                width="100%"
              />
            </VegaGrid>
          </VegaCard>
        </VegaFlex>
        <VegaFlex justifyContent="end" gap="size-12">
          <VegaSkeleton
            animated={true}
            type="ellipse"
            height="40px"
            width="100px"
          />
        </VegaFlex>
      </VegaFlex>
    </VegaCard>
  );
}
