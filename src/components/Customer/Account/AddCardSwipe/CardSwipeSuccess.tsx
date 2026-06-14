"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function CardSwipeSuccess({
  onBack,
  onClose,
}: {
  onBack: VoidFunction;
  onClose: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Successful!"
        subTitle="The customer's payment method has been added."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-8">
        <VegaButton
          label="Exit to Customers"
          variant="secondary"
          onVegaClick={onClose}
          icon="fa-solid fa-share"
        />
        <VegaButton label="Close" variant="primary" onVegaClick={onBack} />
      </VegaFlex>
    </VegaFlex>
  );
}
