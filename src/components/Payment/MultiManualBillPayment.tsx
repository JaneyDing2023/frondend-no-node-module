"use client";

import TransactionBillEntry from "@/components/Transaction/TransactionBillEntry";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButton, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { ReactNode, useState } from "react";

export default function MultiManualBillPayment({
  renderHeader,
  setModalState,
  onAdd,
}: {
  renderHeader: (node: ReactNode) => void;
  setModalState: (value: boolean) => void;
  onAdd?: VoidFunction;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  return (
    <VegaFlex direction="col" gap="size-12">
      <TransactionBillEntry
        renderHeader={renderHeader}
        onNext={() => {
          if (onAdd) {
            onAdd();
          } else {
            push(`/${params.merchant}/transactions/bills`);
          }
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
                  onVegaClick={() => setModalState(false)}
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
    </VegaFlex>
  );
}
