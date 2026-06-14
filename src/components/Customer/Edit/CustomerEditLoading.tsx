"use client";

import PageCard from "@/components/Page/PageCard";
import InputSkeleton from "@/components/Skeletons/InputSkeleton";
import PhoneInputSkeleton from "@/components/Skeletons/PhoneInputSkeleton";
import {
  VegaBox,
  VegaFlex,
  VegaGrid,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function CustomerEditLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaSkeleton animated={true} type="image" height="78px" width="100%" />
      <PageCard variant="border" header="Personal Information">
        <VegaGrid column={3} row={1} gap="size-16">
          <InputSkeleton label="First Name" />
          <InputSkeleton label="Middle Name" />
          <InputSkeleton label="Last Name" />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Address and Location">
        <VegaGrid column={2} row={3} gap="size-16">
          <VegaBox gridColumn="1 / span 2">
            <InputSkeleton label="Address" />
          </VegaBox>
          <InputSkeleton label="City" />
          <InputSkeleton label="State" />
          <InputSkeleton label="Country" />
          <InputSkeleton label="Postal Code" />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Contact Information">
        <VegaGrid column={2} row={2} gap="size-16">
          <VegaBox gridColumn="1 / span 2">
            <InputSkeleton label="Email Address" />
          </VegaBox>
          <PhoneInputSkeleton label="Mobile Phone Number" />
          <PhoneInputSkeleton label="Alternate Phone Number" />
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
