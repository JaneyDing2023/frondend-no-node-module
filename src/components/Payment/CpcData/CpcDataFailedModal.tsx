"use client";

import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";

export default function CpcDataFailedModal({
  open,
  errors,
  onSkip,
  onBack,
  onTryAgain,
}: {
  open: boolean;
  errors: string;
  onSkip: VoidFunction;
  onBack: VoidFunction;
  onTryAgain: VoidFunction;
}) {

  return (
    <VegaModal
      open={open}
      backdrop="static"
      size={{ L: "40%" }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Add Payment Information Failed"
          textSecondary='Click "Try Again" to try adding your payment information again. To change or edit payment information, click "Back." To skip this step and view payment confirmation, click “Skip”.'
        />
      </div>
      <ModalCard
        title="Oops! We ran into a snag!"
        subTitle={errors}
        icon={<FailedCircleX altText="Saving Payment Information Failed" />}
      />
      <VegaFlex justifyContent="space-between" gap="size-12" margin="size-8">
        <VegaButton
          label="Skip"
          variant="secondary"
          onVegaClick={onSkip}
        />
        <VegaFlex justifyContent="end" gap="size-8">
          <VegaButton
            label="Back"
            variant="secondary"
            onVegaClick={onBack}
            icon="fa-solid fa-chevron-left"
          />
          <VegaButton
            label="Try Again"
            variant="primary"
            icon="fa-solid fa-rotate-right"
            onVegaClick={onTryAgain}
          />
        </VegaFlex>
      </VegaFlex>
    </VegaModal>
  );
}