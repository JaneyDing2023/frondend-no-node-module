"use client";
import ContentPageLoading from "@/components/Common/ContentPage/ContentPageLoading";
import {
  VegaCard,
  VegaFlex,
  VegaGrid,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function ScheduledPaymentDetailLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ContentPageLoading>
        <VegaFlex direction="col" gap="size-16">
          {/* Header Section */}
          <VegaFlex direction="row" justifyContent="space-between" gap="size-8">
            <VegaFlex direction="col" gap="size-12">
              <VegaFlex direction="row" gap="size-12" alignItems="center">
                <VegaSkeleton width="80px" height="24px" />
                <VegaSkeleton width="120px" height="20px" />
                <VegaSkeleton width="60px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="row" gap="size-8" alignItems="center">
                <VegaSkeleton width="20px" height="20px" />
                <VegaSkeleton width="150px" height="20px" />
              </VegaFlex>
            </VegaFlex>
            <VegaFlex direction="col" alignItems="end" gap="size-4">
              <VegaSkeleton width="180px" height="20px" />
              <VegaSkeleton width="180px" height="20px" />
            </VegaFlex>
          </VegaFlex>

          {/* Identifier Card */}
          <VegaCard
            backgroundColor="bg-secondary"
            padding={{
              y: "size-12",
              x: "size-20",
            }}
          >
            <VegaGrid gap="size-20" column={{ S: 1, M: 4 }}>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
            </VegaGrid>
          </VegaCard>

          {/* Schedule Information Card */}
          <VegaCard
            backgroundColor="bg-secondary"
            padding={{
              y: "size-12",
              x: "size-20",
            }}
          >
            <VegaGrid gap="size-20" column={{ S: 1, M: 4 }}>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
            </VegaGrid>
          </VegaCard>

          {/* Payment Information Card */}
          <VegaCard
            backgroundColor="bg-secondary"
            padding={{
              y: "size-12",
              x: "size-20",
            }}
          >
            <VegaGrid gap="size-20" column={{ S: 1, M: 4 }}>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
            </VegaGrid>
          </VegaCard>

          {/* Payor Information Card */}
          <VegaCard
            backgroundColor="bg-secondary"
            padding={{
              y: "size-12",
              x: "size-20",
            }}
          >
            <VegaGrid gap="size-20" column={{ S: 1, M: 4 }}>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton width="60px" height="16px" />
                <VegaSkeleton width="120px" height="20px" />
              </VegaFlex>
            </VegaGrid>
          </VegaCard>
        </VegaFlex>
      </ContentPageLoading>

      {/* Payment Methods Card */}
      <VegaCard padding="size-32">
        <VegaFlex gap="size-16" direction="col">
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton width="180px" height="24px" />
            <VegaSkeleton width="280px" height="20px" />
          </VegaFlex>
          {/* Primary Payment Method */}
          <VegaCard
            padding={{
              top: "size-16",
              right: "size-20",
              bottom: "size-16",
              left: "size-20",
            }}
            backgroundColor="bg-primary"
            variant="border"
          >
            <VegaFlex
              direction="row"
              justifyContent="space-between"
              gap="size-8"
            >
              <VegaFlex direction="row" gap="size-8" alignItems="center">
                <VegaSkeleton width="20px" height="20px" />
                <VegaFlex direction="col" gap="size-4">
                  <VegaSkeleton width="180px" height="18px" />
                  <VegaSkeleton width="150px" height="16px" />
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
          </VegaCard>
          {/* Secondary Payment Method (Optional) */}
          <VegaCard
            padding={{
              top: "size-16",
              right: "size-20",
              bottom: "size-16",
              left: "size-20",
            }}
            backgroundColor="bg-primary"
            variant="border"
          >
            <VegaFlex
              direction="row"
              justifyContent="space-between"
              gap="size-8"
            >
              <VegaFlex direction="row" gap="size-8" alignItems="center">
                <VegaSkeleton width="20px" height="20px" />
                <VegaFlex direction="col" gap="size-4">
                  <VegaSkeleton width="180px" height="18px" />
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
          </VegaCard>
        </VegaFlex>
      </VegaCard>
    </VegaFlex>
  );
}
