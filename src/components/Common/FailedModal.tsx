"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";
import FailedCircleX from "@/components/images/FailedCircleX";

export default function FailedModal({
  open,
  headerPrimary,
  headerSecondary,
  subTitle,
  subTitleMessageDetails,
  iconAltText,
  onTryAgain,
  onBack,
  onCancel,
}: {
  open: boolean;
  headerPrimary: string;
  headerSecondary: string;
  subTitle: string;
  subTitleMessageDetails: string;
  iconAltText: string;
  onTryAgain: VoidFunction;
  onBack: VoidFunction;
  onCancel: VoidFunction;
}) {
  return (
    <VegaModal
      open={open}
      size={{ L: "40%" }}
      backdrop="static"
      handleClose={() => {
        onCancel();
        return false;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary={headerPrimary}
          textSecondary={headerSecondary}
        />
      </div>
      <ModalCard
        title={subTitle}
        subTitle={subTitleMessageDetails}
        icon={<FailedCircleX altText={iconAltText} />}
      />
      <div slot="modal-footer">
        <VegaFlex justifyContent="space-between" gap="size-12" margin="size-8">
          <VegaButton
            label="Cancel"
            variant="secondary"
            onVegaClick={onCancel}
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
      </div>
    </VegaModal>
  );
}
