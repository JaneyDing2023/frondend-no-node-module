import TransactionTypeChip from "@/components/TransactionTypeChip/TransactionTypeChip";
import { useApplicationToNames } from "@/hooks/useApplicationToNames";
import { Application } from "@/types/enums/Application";
import { TransactionType } from "@/types/enums/TransactionType";
import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { format } from "date-fns";
import { useRef } from "react";

export default function TransactionHeader({
  application,
  createByUserName,
  transactionId,
  transactionDate,
  transactionType,
}: {
  application: Application;
  createByUserName: string;
  transactionId: number;
  transactionType: TransactionType;
  transactionDate: string;
}) {
  const applicationName = useApplicationToNames(application);
  const processedInfo = useRef<string | null>(null);

  if (processedInfo.current === null) {
    processedInfo.current = `Processed on ${format(transactionDate, "MM-dd-yyyy")} at ${format(transactionDate, "pp")} by ${createByUserName || "Unknown"}`;
  }

  return (
    <VegaFlex direction="col" gap="size-8">
      <VegaFlex direction="row" gap="size-12" alignItems="center">
        <TransactionTypeChip type={transactionType} />
        <VegaFont variant="font-h5">Transaction</VegaFont>
        <VegaFlex gap="size-4" alignItems="center">
          <VegaIcon icon="fa-solid fa-hashtag" color="text-secondary" />
          <VegaFont variant="font-field-label-lg" color="text-secondary">
            {transactionId}
          </VegaFont>
        </VegaFlex>
      </VegaFlex>
      {transactionDate ? (
        <VegaFlex gap="size-8" alignItems="center">
          <VegaIcon icon="fa-light fa-calendar-time" />
          <VegaFont variant="font-field-value">
            {processedInfo.current}
          </VegaFont>
        </VegaFlex>
      ) : null}
      <VegaFlex gap="size-8" alignItems="center">
        <VegaIcon icon="fa-light fa-circle-nodes"></VegaIcon>
        <VegaFont variant="font-field-value">{applicationName}</VegaFont>
      </VegaFlex>
    </VegaFlex>
  );
}
