"use client";

import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import ModalCard from "@/components/ModalCard/ModalCard";

export default function CustomerAccountEditSuccess({
  onDone,
  onClose,
}: {
  onDone: VoidFunction;
  onClose: VoidFunction;
}) {
  return (
    <VegaFlex gap="size-32" direction="col">
      <ModalCard
        title="Success!"
        subTitle="Your customer's payment method has been edited."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButton
          label="Exit to Customers"
          icon="fa-solid fa-share"
          variant="secondary"
          onVegaClick={() => {
            onDone();
          }}
        />
        <VegaButton
          label="Close"
          variant="primary"
          onVegaClick={() => {
            onClose();
          }}
        />
      </VegaFlex>
    </VegaFlex>
  );
}
