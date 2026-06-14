"use client";

import LabelValueSkeleton from "@/components/Skeletons/LabelValueSkeleton";
import {
  VegaCard,
  VegaFlex,
  VegaIcon,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function BillDetailsLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaCard variant="border" padding="size-24">
        <VegaFlex direction="col" gap="size-16">
          <VegaFlex direction="col" gap="size-12">
            <VegaFlex gap="size-12" direction="row" alignItems="center">
              <VegaSkeleton
                animated={true}
                type="ellipse"
                width="63px"
                height="26px"
              />
              <VegaSkeleton
                animated={true}
                type="ellipse"
                width="200px"
                height="24px"
              />
            </VegaFlex>
            <VegaFlex gap="size-8">
              <VegaIcon
                icon="fa-sharp fa-light fa-calendar-clock"
                color="text-secondary"
              />
              <VegaSkeleton
                animated={true}
                type="ellipse"
                width="200px"
                height="18px"
              />
            </VegaFlex>
          </VegaFlex>
          <VegaCard
            backgroundColor="bg-secondary"
            padding={{ x: "size-20", y: "size-12" }}
          >
            <VegaFlex direction="col" gap="size-20">
              <LabelValueSkeleton />
              <LabelValueSkeleton />
              <LabelValueSkeleton />
              <LabelValueSkeleton />
            </VegaFlex>
          </VegaCard>
        </VegaFlex>
      </VegaCard>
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
          width="195px"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
