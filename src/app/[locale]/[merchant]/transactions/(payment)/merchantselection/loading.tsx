"use client";

import PageHeader from "@/components/Common/PageHeader";
import PageCard from "@/components/Page/PageCard";
import InputSkeleton from "@/components/Skeletons/InputSkeleton";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaFlex, VegaModal, VegaSkeleton } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function MerchantSelectionLoading() {
  const [open, setOpen] = useState(true);
  const { push } = useRouter();
  const { merchant } = useParams<MerchantRoute>();

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        setOpen(false);
        push(`/${merchant}/transactions`);
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Merchant Selection"
          textSecondary="Choose a merchant before creating a bill to keep your records accurate."
        />
      </div>
      <PageCard
        variant="border"
        header="Select a Merchant"
        subHeader="Use the dropdown below to select a merchant."
      >
        <InputSkeleton label="Select Merchant" />
      </PageCard>
      <div slot="modal-footer">
        <VegaFlex justifyContent="end" gap="size-12">
          <VegaSkeleton
            animated={true}
            width="106px"
            height="40px"
            type="ellipse"
          />
          <VegaSkeleton
            animated={true}
            width="190px"
            height="40px"
            type="ellipse"
          />
        </VegaFlex>
      </div>
    </VegaModal>
  );
}
