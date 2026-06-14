"use client";

import { IMerchantBill } from "@/types/Bill.types";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaModal,
} from "@globalpayments/vega-react";
import BillDisplay from "../BillDisplay/BillDisplay";
import PageHeader from "../Common/PageHeader";

export default function BillDetailModal({
  bill,
  open,
  onClose,
}: {
  bill: IMerchantBill;
  open: boolean;
  onClose: VoidFunction;
}) {
  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        onClose();
        return true;
      }}
      size={{ XL: "50%" }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="View Bill"
          textSecondary="Review your bill information."
        />
      </div>
      <VegaCard variant="border" padding="size-24">
        <BillDisplay bill={bill} />
      </VegaCard>
      <div slot="modal-footer">
        <VegaFlex gap="size-12" direction="row" justifyContent="end">
          <VegaButton
            variant="secondary"
            label="Close"
            onVegaClick={onClose}
            type="button"
          ></VegaButton>
        </VegaFlex>
      </div>
    </VegaModal>
  );
}
