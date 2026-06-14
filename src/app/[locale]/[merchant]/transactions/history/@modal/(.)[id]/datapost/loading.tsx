"use client";

import PageHeader from "@/components/Common/PageHeader";
import TransactionDatapostLoadingContent from "@/components/Transaction/Datapost/TransactionDatapostLoading";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { VegaFlex, VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function TransactionDataPostLoading() {
  const [open, setOpen] = useState(true);
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        setOpen(false);
        push(`/${params.merchant}/transactions/history/${params.id}/details`);
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="View Data Post Details"
          textSecondary="View the information that was sent and received when processing your transaction."
        />
      </div>
      <VegaFlex direction="col" gap="size-20">
        <TransactionDatapostLoadingContent />
      </VegaFlex>
    </VegaModal>
  );
}
