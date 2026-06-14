import CurrencyFormat from "@/components/Common/CurrencyFormat";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";

export default function FutureDatedTransactionAmountCard({
  amount,
  feeAmount,
  totalAmount,
}: {
  amount: number;
  feeAmount: number;
  totalAmount: number;
}) {
  return (
    <VegaCard variant="border" padding={{ x: "size-24", y: "size-16" }}>
      <VegaGrid column={3}>
        <VegaFlex direction="col">
          <VegaFont color="text-secondary">Base Amount</VegaFont>
          <VegaFont variant="font-field-label-lg-em">
            <CurrencyFormat input={amount}></CurrencyFormat>
          </VegaFont>
        </VegaFlex>
        <VegaFlex direction="col">
          <VegaFont color="text-secondary">Fee Amount</VegaFont>
          <VegaFont variant="font-field-label-lg-em">
            <CurrencyFormat input={feeAmount}></CurrencyFormat>
          </VegaFont>
        </VegaFlex>
        <VegaFlex direction="col">
          <VegaFont color="text-secondary">Total Amount</VegaFont>
          <VegaFont variant="font-field-label-lg-em">
            <CurrencyFormat input={totalAmount}></CurrencyFormat>
          </VegaFont>
        </VegaFlex>
      </VegaGrid>
    </VegaCard>
  );
}
