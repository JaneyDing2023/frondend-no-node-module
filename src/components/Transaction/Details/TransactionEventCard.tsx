import PageCard from "@/components/Page/PageCard";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { ITransactionEvent } from "@/types/Transaction.types";
import {
  VegaButtonLink,
  VegaChip,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import { useParams } from "next/navigation";
import { useRef } from "react";

export default function TransactionEventCard({
  transactionEvent,
  transactionId,
}: {
  transactionEvent: ITransactionEvent;
  transactionId: number;
}) {
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();

  const createdInfo = useRef<string | null>(null);

  if (createdInfo.current === null) {
    createdInfo.current = `Sent on ${format(transactionEvent.createDateUTC ?? "", "MM-dd-yyyy")} at ${format(transactionEvent.createDateUTC ?? "", "pp")}`;
  }

  return (
    <PageCard
      variant="border"
      header={
        <VegaFlex gap="size-12" justifyContent="space-between">
          <VegaFont variant="font-h6">Transaction Event Details</VegaFont>
          <VegaFlex gap="size-12">
            <VegaChip variant="outlined" size="small" text="DataPost" />
            <VegaChip
              variant="outlined"
              size="small"
              chipType="status"
              statusColor={
                transactionEvent.isSuccessful
                  ? "bg-status-success"
                  : "bg-status-error"
              }
              text={transactionEvent.isSuccessful ? "Success" : "Failure"}
            />
          </VegaFlex>
        </VegaFlex>
      }
    >
      <VegaFlex justifyContent="space-between" alignItems="center">
        <VegaFlex gap="size-8" alignItems="center">
          <VegaIcon icon="fa-regular fa-clock" />
          <VegaFont variant="font-field-value">
            {createdInfo.current}{" "}
            <VegaFont as="i" variant="font-field-value">
              {`(${transactionEvent.elapsedTime}ms response time)`}
            </VegaFont>
          </VegaFont>
        </VegaFlex>
        <VegaButtonLink
          icon="fa-solid fa-up-right-from-square"
          label="View Request/Response Details"
          onVegaClick={() => {
            push(
              `/${params.merchant}/transactions/history/${transactionId}/datapost`
            );
          }}
        />
      </VegaFlex>
    </PageCard>
  );
}
