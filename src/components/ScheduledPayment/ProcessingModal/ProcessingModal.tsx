"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaLoadingIndicator, VegaModal } from "@globalpayments/vega-react";

export default function ProcessingModal({ open }: { open: boolean }) {
  return (
    <VegaModal
      open={open}
      size={{ L: "40%" }}
      showCloseButton={false}
      backdrop="static"
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Future Dated Payment"
          textSecondary="View the status of your future dated payment."
        />
      </div>
      <ModalCard
        title="Scheduling payment..."
        subTitle="Please remain on this screen while we are processing your payment."
        footer="If you encounter issues with payment, contact us at 1-866-801-4757."
        icon={<VegaLoadingIndicator size="large" />}
      />
    </VegaModal>
  );
}
