"use client";

import PageHeader from "@/components/Common/PageHeader";
import { VegaButton, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import { useState } from "react";
import TransactionBillEntry from "../../TransactionBillEntry";

export default function MultipleBillEntryContent({
  onCancel,
  onDone,
}: {
  onCancel: VoidFunction;
  onDone: VoidFunction;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <>
      <div slot="modal-title">
        <PageHeader
          textPrimary="New Bill"
          textSecondary="Setup a new bill to pay instantly."
        />
      </div>
      <TransactionBillEntry
        renderHeader={(children) => <div slot="modal-title">{children}</div>}
        onNext={() => {
          onDone();
        }}
        multiBill={true}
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
                  onVegaClick={onCancel}
                ></VegaButton>
                <VegaButton
                  label="Add Bill"
                  type="submit"
                  loading={isSubmitting}
                ></VegaButton>
              </>
            )}
          </VegaFlex>
        }
      />
    </>
  );
}
