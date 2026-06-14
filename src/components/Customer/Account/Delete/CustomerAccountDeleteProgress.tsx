"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaFlex, VegaLoadingIndicator } from "@globalpayments/vega-react";

export default function CustomerAccountDeleteProgress() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Deleting payment method..."
        subTitle="Please stay on this screen while your changes are being saved."
        icon={<VegaLoadingIndicator size="large" />}
      />
    </VegaFlex>
  );
}
