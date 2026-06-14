"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import { FormFieldValidationRule } from "@globalpayments/vega";
import { VegaBox, VegaFont, VegaInput } from "@globalpayments/vega-react";
import { Dispatch, SetStateAction } from "react";
import { ITransactionReversalBill } from "./TransactionReversal.types";

export default function BillReversalRow({
  bill,
  index,
  value,
  setAmounts,
  validationRule,
}: {
  bill: ITransactionReversalBill;
  index: number;
  value: string;
  setAmounts: Dispatch<SetStateAction<ITransactionReversalBill[]>>;
  validationRule?: FormFieldValidationRule<unknown>[];
}) {
  return (
    <>
      <VegaBox alignSelf="center">
        <VegaFont>{`${bill.billTypeName} = ${CurrencyFormat({ input: bill.amount })}`}</VegaFont>
        &nbsp;<VegaFont color="text-error">*</VegaFont>
      </VegaBox>
      <VegaInput
        id={`baseAmount-${index}`}
        data-vega-form={`baseAmount-${index}`}
        type="number"
        max={bill.amount}
        min={0}
        value={value}
        validationRules={validationRule}
        onVegaChange={(e) =>
          setAmounts((values) =>
            values.map((v) =>
              v.id === bill.id ? { ...v, amountToRefund: e.detail } : v
            )
          )
        }
      />
    </>
  );
}
