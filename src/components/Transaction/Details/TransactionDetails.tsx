"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import { ReversalType } from "@/types/enums/ReversalType";
import { Role } from "@/types/enums/Role";
import { ReceiptResponse } from "@/types/ReceiptResponse";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import {
  ReversalTypeResponse,
  TransactionDetailResponse,
} from "@/types/Transaction.types";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use, useEffect } from "react";
import TransactionDetailsContent from "./TransactionDetailsContent";

export default function TransactionDetails({
  reversalTypeRequest,
  transactionDetailRequest,
  userRole,
  receiptRequest,
}: {
  reversalTypeRequest: Promise<ReversalTypeResponse>;
  transactionDetailRequest: Promise<TransactionDetailResponse>;
  userRole: Role;
  receiptRequest: Promise<ReceiptResponse>;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const transactionResponse = use(transactionDetailRequest);
  const reversalTypeResponse = use(reversalTypeRequest);
  const receiptResponse = use(receiptRequest);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<TransactionRoute>();
  const navigate = () => {
    setLoadingIndicator(true);
    push(
      `/${
        params.merchant
      }/transactions/history?${basePageSearchParams.toString()}`
    );
  };

  const errorMessages = useConcatNonEmptyString([
    transactionResponse.isSuccessful ? "" : transactionResponse.message,
    receiptResponse.isSuccessful ? "" : receiptResponse.message,
  ]);

  useEffect(() => setLoadingIndicator(false), [setLoadingIndicator]);

  return transactionResponse.isSuccessful && receiptResponse.isSuccessful ? (
    <TransactionDetailsContent
      reversalType={
        reversalTypeResponse.isSuccessful
          ? reversalTypeResponse.reversalType
          : ReversalType.None
      }
      transaction={transactionResponse.transaction}
      userRole={userRole}
      receipt={receiptResponse}
      headerSlotRender={(children) => (
        <VegaBox margin={{ bottom: "size-12" }}>{children}</VegaBox>
      )}
      onCancel={navigate}
    />
  ) : (
    <ErrorCard message={errorMessages ?? ""} onClose={navigate} />
  );
}
