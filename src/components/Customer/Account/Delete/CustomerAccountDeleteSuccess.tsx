"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerAccountDeleteSuccess({
  onExitToCustomer,
  onClose,
}: {
  onExitToCustomer: VoidFunction;
  onClose: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Success!"
        subTitle="The customer's payment method has been deleted."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButton
          label="Exit to Customers"
          icon="fa-solid fa-share"
          variant="secondary"
          onVegaClick={onExitToCustomer}
        />
        <VegaFlex gap="size-12" justifyContent="end">
          <VegaButton label="Close" onVegaClick={onClose} variant="primary" />
        </VegaFlex>
      </VegaFlex>
    </VegaFlex>
  );
}
