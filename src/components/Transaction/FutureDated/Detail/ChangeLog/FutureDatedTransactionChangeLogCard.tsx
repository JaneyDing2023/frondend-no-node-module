"use client";

import { IFutureDatedTransactionHistory } from "@/types/FutureDatedTransaction.types";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import { useRef } from "react";

enum ValueType {
  String = "string",
  Number = "number",
  Boolean = "boolean",
  Date = "date",
}
const renderAsType = (value: string, type: ValueType): string => {
  switch (type) {
    case ValueType.String:
    case ValueType.Number:
    case ValueType.Boolean:
      return value;
    case ValueType.Date:
      return format(value, "MM/dd/yyyy");
    default:
      throw new Error(`Unsupported type: ${type}`);
  }
};

export default function FutureDatedTransactionChangeLogCard({
  history,
}: {
  history: IFutureDatedTransactionHistory;
}) {
  const actionDescription = useRef(
    history.actionDescription.includes("Cancel")
      ? "Payment Deleted"
      : history.actionDescription
  );
  const actionSubtext = useRef(
    `${format(history.actionDateTimeUtc, "MM/dd/yyyy hh:mm:ss aa")} by ${history.userName}`
  );
  const formattedNewValue = useRef(
    renderAsType(
      history.newValue,
      history.actionDescription.includes("Date")
        ? ValueType.Date
        : ValueType.String
    )
  );
  const formattedPreviousValue = useRef(
    `${history.previousValue ? "Was " : ""}${renderAsType(
      history.previousValue,
      history.actionDescription.includes("Date")
        ? ValueType.Date
        : ValueType.String
    )}`
  );

  return (
    <VegaCard padding="size-20" variant="border">
      <VegaGrid column={2} gap="size-16">
        <VegaFlex direction="col" gap="size-8">
          <VegaFont
            variant="font-h6"
            color={
              history.actionDescription.includes("Cancel")
                ? "text-error"
                : "text-primary"
            }
          >
            {actionDescription.current}
          </VegaFont>
          <VegaFont variant="font-field-label-sm" color="text-secondary">
            {actionSubtext.current}
          </VegaFont>
        </VegaFlex>
        <VegaFlex direction="col" gap="size-8" alignItems="end">
          <VegaFont variant="font-field-label">
            {formattedNewValue.current}
          </VegaFont>
          <VegaFont variant="font-field-label-sm" color="text-secondary">
            {formattedPreviousValue.current}
          </VegaFont>
        </VegaFlex>
      </VegaGrid>
    </VegaCard>
  );
}
