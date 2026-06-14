"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";

import { useTerminal, useTransaction } from "@/hooks/useTerminalHub";
import { ITransactionAction } from "@/types/terminal";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";

export default function PinPadProcessingModal({
  status,
  open,
  onClose,
}: {
  status?: ITransactionAction;
  open: boolean;
  onClose: VoidFunction;
}) {
  const [selectedTerminal] = useTerminal();
  const [, , cancelPayment] = useTransaction();

  return (
    <VegaModal
      open={open}
      showCloseButton={false}
      backdrop="static"
      handleClose={() => {
        onClose();
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Payment Status"
          textSecondary="View the status of your payment."
        />
      </div>
      <VegaFlex gap="size-20" direction="col">
        <ModalCard
          title="Payment Processing..."
          subTitle="Please remain on this screen while we are processing your payment."
          icon={
            <VegaLoadingIndicator hint={status?.message || ""} size="large" />
          }
        />
        <VegaFlex justifyContent="end">
          <VegaButton
            label="Cancel"
            variant="secondary"
            onVegaClick={() =>
              selectedTerminal ? cancelPayment(selectedTerminal) : null
            }
          />
        </VegaFlex>
      </VegaFlex>
    </VegaModal>
  );
}
