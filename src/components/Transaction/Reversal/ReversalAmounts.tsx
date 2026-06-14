"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import CurrencyInput from "@/components/Common/CurrencyInput/CurrencyInput";
import PageCard from "@/components/Page/PageCard";
import {
  VegaBox,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
} from "@globalpayments/vega-react";
import { isNil, sum } from "ramda";
import { useState } from "react";
import { IReversalFormAmounts } from "./TransactionReversal.types";

export default function ReversalAmounts({
  allowsDynamicFeeRefunds,
  baseAmount,
  baseAmountToRefund,
  canBePartiallyReversed,
  chargeFees,
  feeAmount,
  feeAmountToRefund,
  reversalTypeName,
  footer,
  onSubmit,
}: {
  allowsDynamicFeeRefunds: boolean;
  baseAmount: number;
  baseAmountToRefund: string;
  canBePartiallyReversed: boolean;
  chargeFees: boolean;
  feeAmount?: number;
  feeAmountToRefund?: string;
  reversalTypeName: string;
  footer: React.ReactElement;
  onSubmit: (values: IReversalFormAmounts) => void;
}) {
  const [amounts, setAmounts] = useState<IReversalFormAmounts>({
    baseAmountToRefund: baseAmountToRefund,
    feeAmountToRefund: feeAmountToRefund,
  });

  return (
    <VegaForm
      onVegaFormSubmit={(e) => {
        e.preventDefault();
        onSubmit(amounts);
      }}
    >
      <VegaFlex direction="col" gap="size-20">
        <PageCard
          variant="border"
          header={`${reversalTypeName} Amounts`}
          headerVariant="font-h5"
          subHeader="The amount will be returned to the form of payment used to pay for this transaction."
          subHeaderVariant="font-footnote1-short"
        >
          <VegaGrid column={2} gap="size-20">
            <VegaBox alignSelf="center">
              <VegaFont>{`Base Amount ${reversalTypeName}`}</VegaFont>
            </VegaBox>
            {canBePartiallyReversed ? (
              <CurrencyInput
                id="baseAmount"
                data-vega-form="baseAmount"
                max={baseAmount}
                min={0}
                value={amounts.baseAmountToRefund}
                onVegaChange={(e) =>
                  setAmounts((value) => ({
                    ...value,
                    baseAmountToRefund: e.detail,
                  }))
                }
              />
            ) : (
              <VegaFont textAlign="right">
                <CurrencyFormat input={Number(amounts.baseAmountToRefund)} />
              </VegaFont>
            )}
            {chargeFees ? (
              <>
                <VegaBox alignSelf="center">
                  <VegaFont>{`Fee Amount ${reversalTypeName}`}</VegaFont>
                </VegaBox>
                {canBePartiallyReversed ? (
                  allowsDynamicFeeRefunds ? (
                    <CurrencyInput
                      id="feeAmount"
                      data-vega-form="feeAmount"
                      max={feeAmount ?? 0}
                      min={0}
                      value={amounts.feeAmountToRefund ?? "0"}
                      onVegaChange={(e) =>
                        setAmounts((value) => ({
                          ...value,
                          feeAmountToRefund: e.detail,
                        }))
                      }
                      disabled={isNil(feeAmountToRefund)}
                    />
                  ) : (
                    <VegaFont textAlign="right">Pending...</VegaFont>
                  )
                ) : (
                  <VegaFont textAlign="right">
                    <CurrencyFormat
                      input={Number(amounts.feeAmountToRefund ?? "0")}
                    />
                  </VegaFont>
                )}
              </>
            ) : null}
            <VegaBox alignSelf="center">
              <VegaFont variant="font-field-label-em">{`Total ${reversalTypeName} Amount`}</VegaFont>
            </VegaBox>
            <VegaFont textAlign="right" variant="font-field-label-em">
              <CurrencyFormat
                input={sum([
                  Number(amounts.baseAmountToRefund),
                  chargeFees && allowsDynamicFeeRefunds
                    ? (Number(amounts.feeAmountToRefund) ?? 0)
                    : 0,
                ])}
              />
            </VegaFont>
          </VegaGrid>
        </PageCard>
        {footer}
      </VegaFlex>
    </VegaForm>
  );
}
