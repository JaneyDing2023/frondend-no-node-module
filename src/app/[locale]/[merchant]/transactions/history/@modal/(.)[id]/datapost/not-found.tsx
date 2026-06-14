"use client";

import NotFoundPage from "@/components/NotFoundPage/NotFoundPage";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function TransactionDataPostNotFound() {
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
      <div slot="modal-title">Not Found</div>
      <NotFoundPage
        message={`Transaction with ID of '${params.id}' could not be found.`}
        onClose={() => {
          setOpen(false);
          push(`/${params.merchant}/transactions/history/${params.id}/details`);
        }}
      />
    </VegaModal>
  );
}
