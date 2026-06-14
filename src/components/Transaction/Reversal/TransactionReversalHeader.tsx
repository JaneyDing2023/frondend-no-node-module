"use client";

import ContentPage from "@/components/Common/ContentPage/ContentPage";
import { useReversalTypeToNames } from "@/hooks/useReversalTypeToNames";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import { ReversalType } from "@/types/enums/ReversalType";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { ReversalTypeResponse } from "@/types/Transaction.types";
import { useParams } from "next/navigation";
import { use } from "react";

export default function TransactionReversalHeader({
  reversalTypeRequest,
  children,
}: {
  reversalTypeRequest: Promise<ReversalTypeResponse>;
  children: React.ReactNode;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const reversalTypeResponse = use(reversalTypeRequest);
  const params = useParams<TransactionRoute>();
  const { push } = useRouter();

  const reversalTypeName = useReversalTypeToNames(
    reversalTypeResponse.isSuccessful
      ? reversalTypeResponse.reversalType
      : ReversalType.None
  );

  if (reversalTypeResponse.isSuccessful) {
    return (
      <ContentPage
        header={
          reversalTypeResponse.reversalType === ReversalType.None
            ? "Transaction"
            : `${reversalTypeName} Transaction`
        }
        subHeader={
          reversalTypeResponse.reversalType === ReversalType.None
            ? "This transaction cannot be reversed."
            : `${reversalTypeName} an amount on your transaction or cancel.`
        }
        onBackClick={() => {
          setLoadingIndicator(true);
          push(`/${params.merchant}/transactions/history/${params.id}/details`);
        }}
        buttonToolTip="Return to transaction details page."
      >
        {children}
      </ContentPage>
    );
  }

  return children;
}
