"use client";

import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";

const getInitialPaymentMethodText = (initialPaymentMethod: number) => {
  switch (initialPaymentMethod) {
    case 0:
      return "None";
    case 1:
      return "Card";
    case 2:
      return "Other";
  }
};

export default function ScheduledPaymentDetailPaymentInformation({
  initialPaymentMethod,
  totalNumberOfPayments,
}: {
  initialPaymentMethod: number;
  totalNumberOfPayments: number;
}) {
  return (
    <>
      <VegaFont variant="font-h6">Payment Information</VegaFont>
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
              Initial Payment Method
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {getInitialPaymentMethodText(initialPaymentMethod)}
            </VegaFont>
          </VegaFlex>

          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Total Number of Payments
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {totalNumberOfPayments}
            </VegaFont>
          </VegaFlex>
        </VegaGrid>
      </VegaCard>
    </>
  );
}
