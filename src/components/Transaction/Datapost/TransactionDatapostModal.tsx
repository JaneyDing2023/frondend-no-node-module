"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { TransactionDetailResponse } from "@/types/Transaction.types";
import { useParams } from "next/navigation";
import TransactionDatapostContent from "./TransactionDatapostContent";
import { use } from "react";

export default function TransactionDatapostModal({
  transactionRequest,
}: {
  transactionRequest: Promise<TransactionDetailResponse>;
}) {
  const transactionResponse = use(transactionRequest);
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(`/${params.merchant}/transactions/history/${params.id}/details`);
      }}
      contentSlot={(onCancel: VoidFunction) =>
        transactionResponse.isSuccessful ? (
          <TransactionDatapostContent
            invertBackground={true}
            transactionEvents={
              transactionResponse.transaction.transactionEvents
            }
            headerSlotRender={(children) => (
              <div slot="modal-title">{children}</div>
            )}
            onCancel={onCancel}
          />
        ) : (
          <ErrorCard
            message={transactionResponse.message ?? ""}
            onClose={onCancel}
          />
        )
      }
    />
  );
}
