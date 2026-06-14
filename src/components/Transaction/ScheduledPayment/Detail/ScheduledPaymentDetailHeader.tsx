"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import { useScheduledPaymentStatusToBackgroundColor } from "@/hooks/useScheduledPaymentStatusToBackgroundColor";
import {
  VegaBox,
  VegaChip,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";

export default function ScheduledPaymentDetailHeader({
  planId,
  billTypeName,
  status,
  scheduleTypeText,
  planAmount,
  amountCollected,
}: {
  planId: number;
  billTypeName: string;
  status: string;
  scheduleTypeText: string;
  planAmount: number;
  amountCollected: number;
}) {
  const statusColor = useScheduledPaymentStatusToBackgroundColor(status);

  return (
    <VegaFlex direction="row" justifyContent="space-between" gap="size-8">
      <VegaFlex direction="col" justifyContent="center" gap="size-12">
        <VegaFlex
          direction="row"
          alignItems="center"
          justifyContent="start"
          gap="size-12"
        >
          <VegaChip
            bgColor={statusColor}
            text={status}
            textColor="text-secondary"
            size="small"
          ></VegaChip>

          <VegaBox corners="rounded-none">
            <VegaFont
              color="text-sidebar-link-hover"
              variant="font-btn-label-lg"
            >
              {billTypeName}
            </VegaFont>
          </VegaBox>
          <VegaFlex gap="size-4" alignItems="center">
            <VegaIcon icon="fa-solid fa-hashtag" color="text-secondary" />
            <VegaFont variant="font-field-label-lg" color="text-secondary">
              {planId}
            </VegaFont>
          </VegaFlex>
        </VegaFlex>

        <VegaFlex direction="row" alignItems="center" gap="size-8">
          <VegaIcon icon="far fa-calendar-lines" size="size-20" />
          <VegaFont color="text-sidebar-link-hover" variant="font-field-value">
            {scheduleTypeText}
          </VegaFont>
        </VegaFlex>
      </VegaFlex>

      <VegaFlex
        direction="col"
        alignItems="end"
        justifyContent="center"
        gap="size-4"
      >
        <VegaFlex
          direction="row"
          alignItems="center"
          justifyContent="start"
          gap="size-4"
        >
          <VegaFont color="text-sidebar-link-hover" variant="font-p2-short">
            Plan Amount:
          </VegaFont>

          <VegaFont color="text-sidebar-link-hover" variant="font-btn-label-lg">
            <CurrencyFormat input={planAmount} />
          </VegaFont>
        </VegaFlex>

        <VegaFlex direction="row" alignItems="center" gap="size-4">
          <VegaFont color="text-sidebar-link-hover" variant="font-p2-short">
            Amount Collected:
          </VegaFont>

          <VegaFont color="text-sidebar-link-hover" variant="font-btn-label-lg">
            <CurrencyFormat input={amountCollected} />
          </VegaFont>
        </VegaFlex>
      </VegaFlex>
    </VegaFlex>
  );
}
