"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function CardSwipeSuccess({
  onClose,
}: {
  onClose: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Successful!"
        subTitle="The payment method has been added."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-8">
        <VegaButton label="Close" variant="primary" onVegaClick={onClose} />
      </VegaFlex>
    </VegaFlex>
  );
}
