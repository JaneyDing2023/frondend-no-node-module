"use client";

import NotFoundPage from "@/components/NotFoundPage/NotFoundPage";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { useParams } from "next/navigation";

export default function TransactionDataPostNotFound() {
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<TransactionRoute>();

  return (
    <NotFoundPage
      message={`Transaction with ID of '${params.id}' could not be found.`}
      onClose={() => {
        push(
          `/${
            params.merchant
          }/transactions/history?${basePageSearchParams.toString()}`
        );
      }}
    />
  );
}
