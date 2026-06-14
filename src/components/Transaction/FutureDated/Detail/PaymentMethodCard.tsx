"use client";

import PageCard from "@/components/Page/PageCard";
import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { equals, not } from "ramda";
import { useRef } from "react";

export default function PaymentMethodCard({
  paymentMethod,
  maskedAccountNumber,
  expirationMonth,
  expirationYear,
}: {
  paymentMethod: string;
  maskedAccountNumber: string;
  expirationMonth?: string;
  expirationYear?: string;
}) {
  const paymentMethodRef = useRef<string>(
    `${paymentMethod} ending in ${maskedAccountNumber}`
  );
  const expirationDate = useRef<string>(
    `Expires on ${expirationMonth}/${expirationYear}`
  );

  return (
    <PageCard variant="border" header="Payment Method" headerVariant="font-h6">
      <VegaFlex direction="col">
        <VegaFlex gap="size-8" alignItems="baseline">
          <VegaIcon icon="fa-regular fa-wallet" />
          <VegaFlex direction="col">
            <VegaFont variant="font-field-value">
              {paymentMethodRef.current}
            </VegaFont>
            {not(equals(paymentMethod, "ACH")) ? (
              <VegaFont variant="font-field-value">
                {expirationDate.current}
              </VegaFont>
            ) : null}
          </VegaFlex>
        </VegaFlex>
      </VegaFlex>
    </PageCard>
  );
}
