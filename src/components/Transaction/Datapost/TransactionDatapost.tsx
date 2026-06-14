"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { TransactionDetailResponse } from "@/types/Transaction.types";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import TransactionDatapostContent from "./TransactionDatapostContent";
import { use } from "react";

export default function TransactionDatapost({
  transactionRequest,
}: {
  transactionRequest: Promise<TransactionDetailResponse>;
}) {
  const transactionResponse = use(transactionRequest);
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();

  const onCancel = () =>
    push(`/${params.merchant}/transactions/history/${params.id}/details`);

  return transactionResponse.isSuccessful ? (
    <TransactionDatapostContent
      transactionEvents={transactionResponse.transaction.transactionEvents}
      headerSlotRender={(children) => (
        <VegaBox margin={{ bottom: "size-12" }}>{children}</VegaBox>
      )}
      onCancel={onCancel}
    />
  ) : (
    <ErrorCard message={transactionResponse.message ?? ""} onClose={onCancel} />
  );
}
