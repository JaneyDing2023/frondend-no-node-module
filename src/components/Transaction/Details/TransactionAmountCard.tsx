import CurrencyFormat from "@/components/Common/CurrencyFormat";
import { TransactionType } from "@/types/enums/TransactionType";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";
import { useRef } from "react";

export default function TransactionAmountCard({
  amount,
  feeAmount,
  totalAmount,
  totalNetAmount,
  transactionType,
}: {
  amount: number;
  feeAmount: number;
  totalAmount: number;
  totalNetAmount: number;
  transactionType: TransactionType;
}) {
  const showRemainingAmount = useRef(
    transactionType === TransactionType.Reversal
  );

  return (
    <VegaCard variant="border" padding={{ x: "size-24", y: "size-16" }}>
      <VegaGrid column={showRemainingAmount.current ? 3 : 4}>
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
        {showRemainingAmount.current ? null : (
          <VegaFlex direction="col">
            <VegaFont color="text-secondary">Remaining Amount</VegaFont>
            <VegaFont variant="font-field-label-lg-em">
              <CurrencyFormat input={totalNetAmount}></CurrencyFormat>
            </VegaFont>
          </VegaFlex>
        )}
      </VegaGrid>
    </VegaCard>
  );
}
