"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function UserEditSuccess({
  onClose,
  onDone,
}: {
  onClose: VoidFunction;
  onDone: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Successful!"
        subTitle="Your user has been edited."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButton
          label="Exit to Management"
          variant="secondary"
          icon="fa-solid fa-share"
          onVegaClick={onDone}
        />
        <VegaButton label="Close" variant="primary" onVegaClick={onClose} />
      </VegaFlex>
    </VegaFlex>
  );
}
