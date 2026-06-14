"use client";

import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";
import { format, parseISO } from "date-fns";
import { useMemo } from "react";

export default function ScheduledPaymentDetailScheduleInformation({
  planType,
  scheduleTypeText,
  createdDate,
  createdBy,
}: {
  planType: string;
  scheduleTypeText: string;
  createdDate: string;
  createdBy: string;
}) {
  const formattedCreateDate = useMemo(() => {
    return format(parseISO(createdDate), "MM-dd-yyyy");
  }, [createdDate]);

  return (
    <>
      <VegaFont variant="font-h6">Schedule Information</VegaFont>
      <VegaCard
        backgroundColor="bg-secondary"
        padding={{
          y: "size-12",
          x: "size-20",
        }}
      >
        <VegaGrid gap="size-20" column={{ S: 1, M: 4 }}>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Plan Type
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {planType}
            </VegaFont>
          </VegaFlex>

          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Schedule Type
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {scheduleTypeText}
            </VegaFont>
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Created On
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {formattedCreateDate}
            </VegaFont>
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Created By
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {createdBy}
            </VegaFont>
          </VegaFlex>
        </VegaGrid>
      </VegaCard>
    </>
  );
}
