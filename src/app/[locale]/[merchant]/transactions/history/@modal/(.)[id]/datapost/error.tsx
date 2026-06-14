"use client";

import ErrorPage from "@/components/ErrorPage/ErrorPage";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function TransactionDataPostErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [open, setOpen] = useState(true);
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();

  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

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
      <div slot="modal-title">Error</div>
      <ErrorPage
        message={error.message}
        title="There was an error getting the transaction."
      />
      <div slot="modal-footer">
        <VegaFlex justifyContent="end">
          <VegaButton
            variant="primary"
            icon="fa-solid fa-rotate-right"
            onVegaClick={
              // Attempt to recover by trying to re-render the segment
              () => reset()
            }
          >
            Try again
          </VegaButton>
        </VegaFlex>
      </div>
    </VegaModal>
  );
}
