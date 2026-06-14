"use client";

import { IScheduledPaymentBill } from "@/app/api/types/ScheduledPayment.types";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";

export default function ScheduledPaymentDetailIdentifierCard({
  bill,
}: {
  bill: IScheduledPaymentBill;
}) {
  return (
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
            {bill.identifier1Label ?? "ID1"}
          </VegaFont>
          <VegaFont
            style={{ wordBreak: "break-all" }}
            variant="font-field-value"
          >
            {bill.id1}
          </VegaFont>
        </VegaFlex>

        {bill.identifier2Label ? (
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              {bill.identifier2Label}
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {bill.id2}
            </VegaFont>
          </VegaFlex>
        ) : null}
        {bill.identifier3Label ? (
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              {bill.identifier3Label}
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {bill.id3}
            </VegaFont>
          </VegaFlex>
        ) : null}
        {bill.identifier4Label ? (
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              {bill.identifier4Label}
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {bill.id4}
            </VegaFont>
          </VegaFlex>
        ) : null}
      </VegaGrid>
    </VegaCard>
  );
}
