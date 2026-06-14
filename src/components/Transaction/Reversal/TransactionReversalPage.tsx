"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantTransactionReversalConfigurations } from "@/types/configurations/IMerchantTransactionReversalConfigurations";
import { ReversalType } from "@/types/enums/ReversalType";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import {
  ReversalTypeResponse,
  TransactionDetailResponse,
} from "@/types/Transaction.types";
import { VegaProgressTracker } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use, useEffect } from "react";
import TransactionReversalContent from "./TransactionReversalContent";

const reverseTransactionSteps = ["Amounts", "Details", "Review"];

export default function TransactionReversalPage({
  merchantConfigurationRequest,
  reversalTypeRequest,
  transactionDetailRequest,
}: {
  merchantConfigurationRequest: Promise<
    MerchantConfigurationResult<IMerchantTransactionReversalConfigurations>
  >;
  reversalTypeRequest: Promise<ReversalTypeResponse>;
  transactionDetailRequest: Promise<TransactionDetailResponse>;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const merchantConfigurationResponse = use(merchantConfigurationRequest);
  const reversalTypeResponse = use(reversalTypeRequest);
  const transactionDetailResponse = use(transactionDetailRequest);
  const [step, completedSteps, setStep] = useProgressStepTracker(
    reverseTransactionSteps
  );
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();
  const errorMessages = useConcatNonEmptyString([
    merchantConfigurationResponse.isSuccessful
      ? ""
      : merchantConfigurationResponse.message,
    reversalTypeResponse.isSuccessful ? "" : reversalTypeResponse.message,
    transactionDetailResponse.isSuccessful
      ? ""
      : transactionDetailResponse.message,
  ]);

  useEffect(() => setLoadingIndicator(false), [setLoadingIndicator]);

  if (
    merchantConfigurationResponse.isSuccessful &&
    reversalTypeResponse.isSuccessful &&
    transactionDetailResponse.isSuccessful
  ) {
    if (reversalTypeResponse.reversalType === ReversalType.None) {
      return (
        <ErrorCard message="This transaction cannot be reversed. Use the Back button above to return to the transaction details page." />
      );
    } else {
      return (
        <>
          <VegaProgressTracker
            canClickStep={false}
            direction="horizontal"
            current={step}
            completedSteps={completedSteps}
            steps={reverseTransactionSteps}
          />
          <TransactionReversalContent
            merchantConfiguration={
              merchantConfigurationResponse.merchantConfigValues
            }
            reversalType={reversalTypeResponse.reversalType}
            transaction={transactionDetailResponse.transaction}
            step={step}
            setStep={setStep}
          />
        </>
      );
    }
  } else {
    return (
      <ErrorCard
        message={errorMessages}
        onClose={() => {
          push(`/${params.merchant}/transactions/history/${params.id}/details`);
        }}
      />
    );
  }
}
