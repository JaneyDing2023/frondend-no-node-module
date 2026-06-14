"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaLoadingIndicator, VegaModal } from "@globalpayments/vega-react";


export default function CpcDataProcessingModal({ open }: { open: boolean }) {

  return (
    <VegaModal
      open={open}
      showCloseButton={false}
      backdrop="static"
      size={{ L: "40%" }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Payment Information Status"
          textSecondary="View the status of saving your payment information."
        />
      </div>
      <ModalCard
        title="Saving information..."
        subTitle="Please remain on this screen while we are saving your info."
        icon={
          <VegaLoadingIndicator size="large" />
        }
      />
    </VegaModal>
  );
}