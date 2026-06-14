"use client";

import {
  VegaButton,
  VegaFlex,
  VegaModal,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import TransactionBillEntry from "../Transaction/TransactionBillEntry";
import PageHeader from "../Common/PageHeader";
import { IBill } from "@/types/Bill.types";
import { useState } from "react";

export default function BillEditModal({
  bill,
  open,
  onClose,
  canEditAmount,
}: {
  bill: IBill | undefined;
  open: boolean;
  onClose: VoidFunction;
  canEditAmount: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        onClose();
        return true;
      }}
      showCloseButton={false}
      size={{ XL: "50%" }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Edit Bill"
          textSecondary="Edit a bill to pay instantly."
        />
      </div>
      <TransactionBillEntry
        multiBill={true}
        canEditAmount={canEditAmount}
        renderHeader={() => {}}
        onNext={onClose}
        defaultBill={bill}
        setIsLoading={setIsLoading}
        setIsSubmitting={setIsSubmitting}
        footer={
          <VegaFlex direction="row" gap="size-12" justifyContent="end">
            {isLoading ? (
              <>
                <VegaSkeleton
                  animated={true}
                  type="ellipse"
                  height="40px"
                  width="107px"
                />
                <VegaSkeleton
                  animated={true}
                  type="ellipse"
                  height="40px"
                  width="103px"
                />
              </>
            ) : (
              <>
                <VegaButton
                  variant="secondary"
                  label="Cancel"
                  onVegaClick={onClose}
                ></VegaButton>
                <VegaButton
                  label="Save Changes"
                  type="submit"
                  loading={isSubmitting}
                ></VegaButton>
              </>
            )}
          </VegaFlex>
        }
      />
    </VegaModal>
  );
}
