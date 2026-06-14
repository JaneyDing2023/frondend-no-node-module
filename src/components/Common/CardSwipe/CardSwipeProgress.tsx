"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";

export default function CardSwipeProgress({
  onCancel,
}: {
  onCancel: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Obtaining Card Information..."
        subTitle="Follow the instructions on your terminal device."
        icon={<VegaLoadingIndicator size="large" />}
      />
      <VegaFlex justifyContent="end">
        <VegaButton label="Cancel" variant="secondary" onVegaClick={onCancel} />
      </VegaFlex>
    </VegaFlex>
  );
}
