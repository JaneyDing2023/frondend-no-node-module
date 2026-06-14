"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerAddSuccess({
  onViewDetails,
  onDone,
}: {
  onViewDetails: VoidFunction;
  onDone: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Success!"
        subTitle="Your new customer has been added."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButton
          label="View Details"
          variant="secondary"
          onVegaClick={onViewDetails}
        />
        <VegaButton
          label="Exit to Customers"
          icon="fa-solid fa-share"
          variant="primary"
          onVegaClick={onDone}
        />
      </VegaFlex>
    </VegaFlex>
  );
}
