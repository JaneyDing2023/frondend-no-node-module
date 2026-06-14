"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import FailedCircleX from "@/components/images/FailedCircleX";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function EditApiCredentialsError({
  message,
  onBack,
  onCancel,
  onTryAgain,
}: {
  message: string;
  onBack: VoidFunction;
  onCancel: VoidFunction;
  onTryAgain: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Oops! We ran into a snag!"
        subTitle={message}
        icon={<FailedCircleX altText="Failed" />}
      />
      <VegaFlex justifyContent="space-between" gap="size-12">
        <VegaButton
          id="edit-credential-error-cancel"
          label="Cancel"
          variant="secondary"
          onVegaClick={onCancel}
        />
        <VegaFlex justifyContent="end" gap="size-12">
          <VegaButton
            id="edit-credential-error-back"
            label="Back"
            variant="secondary"
            onVegaClick={onBack}
            icon="fa-solid fa-chevron-left"
          />
          <VegaButton
            id="edit-credential-error-try-again"
            label="Try Again"
            variant="primary"
            icon="fa-solid fa-rotate-right"
            onVegaClick={onTryAgain}
          />
        </VegaFlex>
      </VegaFlex>
    </VegaFlex>
  );
}
