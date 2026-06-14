"use client";

import PageCard from "@/components/Page/PageCard";
import InputSkeleton from "@/components/Skeletons/InputSkeleton";
import {
  VegaBox,
  VegaFlex,
  VegaGrid,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function EditApiCredentialsLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaSkeleton animated={true} type="image" height="78px" width="100%" />
      <PageCard variant="border" header="User Information">
        <VegaGrid column={2} gap="size-20">
          <VegaBox gridColumn="1 / span 2">
            <InputSkeleton label="API Username" />
          </VegaBox>
          <VegaBox gridColumn="1 / span 2">
            <InputSkeleton label="Email Address" />
          </VegaBox>
          <VegaBox gridColumn="1 / span 2">
            <VegaSkeleton
              animated={true}
              type="image"
              height="76px"
              width="100%"
            />
          </VegaBox>
          <InputSkeleton label="Password" />
          <InputSkeleton label="Confirm Password" />
        </VegaGrid>
      </PageCard>
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaSkeleton
          animated={true}
          type="ellipse"
          height="40px"
          width="106px"
        />
        <VegaSkeleton
          animated={true}
          type="ellipse"
          height="40px"
          width="182px"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
