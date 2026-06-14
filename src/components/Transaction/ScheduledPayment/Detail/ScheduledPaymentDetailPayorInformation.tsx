"use client";

import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";

export default function ScheduledPaymentDetailPayorInformation({
  firstName,
  lastName,
  email,
  phoneNumber,
}: {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}) {
  return (
    <>
      <VegaFont variant="font-h6">Payor Information</VegaFont>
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
              Payor First Name
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {firstName}
            </VegaFont>
          </VegaFlex>

          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Payor Last Name
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {lastName}
            </VegaFont>
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Payor Email Address
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {email}
            </VegaFont>
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-btn-label">
              Payor Phone Number
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {phoneNumber}
            </VegaFont>
          </VegaFlex>
        </VegaGrid>
      </VegaCard>
    </>
  );
}
