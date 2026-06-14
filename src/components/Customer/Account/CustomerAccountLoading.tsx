"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaGrid,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function CustomerAccountLoading() {
  return (
    <>
      <VegaCard variant="border" padding="size-24">
        <VegaFlex direction="col" gap="size-16">
          <PageHeaderLoading />
          <VegaGrid column={2} gap="size-16">
            <VegaBox gridColumn="span 2">
              <VegaSkeleton animated={true} width="100%" />
            </VegaBox>
            <VegaBox gridColumn="span 2">
              <VegaSkeleton animated={true} width="100%" />
            </VegaBox>
            <VegaSkeleton animated={true} width="100%" />
            <VegaSkeleton animated={true} width="100%" />
            <VegaSkeleton animated={true} width="100%" />
            <VegaSkeleton animated={true} width="100%" />
          </VegaGrid>
        </VegaFlex>
      </VegaCard>
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaSkeleton animated={true} />
        <VegaSkeleton animated={true} />
      </VegaFlex>
    </>
  );
}
