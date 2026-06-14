"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import DeleteCircleTrash from "@/components/images/DeleteCircleTrash";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerAccountDelete({
  message,
  onCancel,
  onDelete,
}: {
  message: string;
  onCancel: VoidFunction;
  onDelete: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title={message}
        subTitle="This action cannot be undone."
        icon={<DeleteCircleTrash altText="Delete" />}
      />
      <VegaFlex justifyContent="end" gap="size-12" margin="size-8">
        <VegaFlex justifyContent="end" gap="size-8">
          <VegaButton
            label="Cancel"
            variant="secondary"
            onVegaClick={onCancel}
          />
          <VegaButton
            label="Delete Payment Method"
            variant="primary"
            danger={true}
            onVegaClick={onDelete}
          />
        </VegaFlex>
      </VegaFlex>
    </VegaFlex>
  );
}
