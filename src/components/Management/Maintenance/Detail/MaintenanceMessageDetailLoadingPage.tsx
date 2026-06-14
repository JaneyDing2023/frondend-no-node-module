"use client";

import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function MaintenanceMessageDetailLoadingPage() {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  return (
    <>
      <PageHeaderWithBackButton
        textPrimary="Maintenance Message"
        textSecondary="View maintenance message details, and edit or delete."
        onClick={() => push(`/${params.merchant}/management/maintenance`)}
      />
      <VegaFlex direction="col" gap="size-20">
        <VegaCard padding="size-24" variant="border">
          <VegaFlex direction="col" gap="size-16">
            <VegaFont variant="font-h5">Application Information</VegaFont>
            <VegaFlex direction="col" gap="size-8">
              <VegaFont variant="font-btn-label">Applications</VegaFont>
              <VegaSkeleton
                type="image"
                animated={true}
                height={50}
                width="100%"
              />
            </VegaFlex>
          </VegaFlex>
        </VegaCard>
        <VegaCard variant="border" padding="size-24">
          <VegaFlex direction="col" gap="size-16">
            <VegaFont variant="font-h5">Date and Time</VegaFont>
            <VegaFlex direction="col" gap="size-8">
              <VegaFont variant="font-btn-label">Timezone</VegaFont>
              <VegaSkeleton type="text" animated={true} width="100px" />
            </VegaFlex>
            <VegaFlex direction="row" gap="size-16">
              <VegaFlex direction="col" gap="size-8">
                <VegaFont variant="font-btn-label">Date From</VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="far fa-calendar-days"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaSkeleton type="text" animated={true} width="100px" />
                </VegaFlex>
              </VegaFlex>
              <VegaFlex direction="col" alignItems="stretch" gap="size-8">
                <VegaFont variant="font-btn-label">Time</VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="fas fa-alarm-clock"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaSkeleton type="text" animated={true} width="100px" />
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
            <VegaFlex
              direction="row"
              alignItems="stretch"
              justifyContent="start"
              gap="size-16"
            >
              <VegaFlex direction="col" gap="size-8">
                <VegaFont variant="font-btn-label">Date To</VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="far fa-calendar-days"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaSkeleton type="text" animated={true} width="100px" />
                </VegaFlex>
              </VegaFlex>
              <VegaFlex
                direction="col"
                alignItems="stretch"
                justifyContent="start"
                gap="size-8"
              >
                <VegaFont
                  variant="font-btn-label"
                  style={{
                    textAlign: "left",
                    verticalAlign: "top",
                    alignSelf: "stretch",
                  }}
                >
                  Time
                </VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="fas fa-alarm-clock"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaSkeleton type="text" animated={true} width="100px" />
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
          </VegaFlex>
        </VegaCard>
        <VegaCard padding="size-24" variant="border">
          <VegaFlex direction="col" gap="size-16">
            <VegaFont variant="font-h5">Messages</VegaFont>
            <VegaSkeleton type="image" animated={true} width="100%" />
          </VegaFlex>
        </VegaCard>
        <VegaFlex gap="size-8" justifyContent="end">
          <VegaSkeleton
            animated={true}
            type="ellipse"
            height="40px"
            width="243px"
          />
        </VegaFlex>
      </VegaFlex>
    </>
  );
}
