"use client";

import PageCard from "@/components/Page/PageCard";
import {
  VegaBox,
  VegaFlex,
  VegaGrid,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import ReadOnlyInputSkeleton from "../../Skeletons/ReadOnlyInputSkeleton";

export default function CustomerDetailLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <PageCard variant="border" header="Personal Information">
        <VegaGrid column={3} row={1} gap="size-16">
          <ReadOnlyInputSkeleton label="First Name" />
          <ReadOnlyInputSkeleton label="Middle Name" />
          <ReadOnlyInputSkeleton label="Last Name" />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Address and Location">
        <VegaGrid column={3} gap="size-16">
          <VegaBox gridColumn="1 / span 3">
            <ReadOnlyInputSkeleton label="Address" />
          </VegaBox>
          <ReadOnlyInputSkeleton label="City and State" />
          <ReadOnlyInputSkeleton label="Country" />
          <ReadOnlyInputSkeleton label="Postal Code" />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Contact Information">
        <VegaGrid column={3} gap="size-16">
          <ReadOnlyInputSkeleton label="Email Address" />
          <ReadOnlyInputSkeleton label="Mobile Phone Number" />
          <ReadOnlyInputSkeleton label="Alternate Phone Number" />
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
          width="248px"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
