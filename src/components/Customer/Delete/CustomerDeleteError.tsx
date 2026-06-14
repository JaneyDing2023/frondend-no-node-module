"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import FailedCircleX from "@/components/images/FailedCircleX";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerDeleteError({
  message,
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
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButton label="Cancel" variant="secondary" onVegaClick={onCancel} />
        <VegaButton
          label="Try Again"
          variant="primary"
          icon="fa-solid fa-rotate-right"
          onVegaClick={onTryAgain}
        />
      </VegaFlex>
    </VegaFlex>
  );
}
