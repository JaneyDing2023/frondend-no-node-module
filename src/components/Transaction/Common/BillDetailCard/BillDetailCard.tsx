import CurrencyFormat from "@/components/Common/CurrencyFormat";
import { IBillTransaction } from "@/types/Transaction.types";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";

export default function BillDetailCard({
  billTransaction,
}: {
  billTransaction: IBillTransaction;
}) {
  return (
    <VegaCard padding="size-24" margin={{ top: "size-8" }} variant="border">
      <VegaFlex direction="col" gap="size-16">
        <VegaFlex direction="col">
          <VegaFlex
            gap="size-40"
            alignItems="center"
            justifyContent="space-between"
          >
            <VegaFont variant="font-h6">
              {billTransaction.billTypeName}
            </VegaFont>
            <VegaFont variant="font-h6">
              <CurrencyFormat
                input={billTransaction.amount}
              ></CurrencyFormat>
            </VegaFont>
          </VegaFlex>
        </VegaFlex>
        <VegaGrid gap="size-20" column={1}>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-field-value">
              {billTransaction.id1Label ?? "ID1"}
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value"
            >
              {billTransaction.id1}
            </VegaFont>
          </VegaFlex>
          {billTransaction.id2Label ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-value">
                {billTransaction.id2Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value"
              >
                {billTransaction.id2}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {billTransaction.id3Label ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-value">
                {billTransaction.id3Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value"
              >
                {billTransaction.id3}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {billTransaction.id4Label ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-value">
                {billTransaction.id4Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value"
              >
                {billTransaction.id4}
              </VegaFont>
            </VegaFlex>
          ) : null}
        </VegaGrid>
      </VegaFlex>
    </VegaCard>
  );
}
