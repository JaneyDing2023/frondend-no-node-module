"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import PageCard from "@/components/Page/PageCard";
import { FormFieldStatusMeta } from "@globalpayments/vega";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
  VegaTextarea,
} from "@globalpayments/vega-react";
import { useFormatter } from "next-intl";
import { equals, gt, subtract, sum } from "ramda";
import { useState } from "react";
import BillReversalRow from "./BillReversalRow";
import {
  IReversalDetails,
  ITransactionReversalBill,
} from "./TransactionReversal.types";

export default function ReversalDetails({
  baseAmountToRefund,
  bills,
  defaultReason,
  reversalTypeName,
  footer,
  showBillsSection,
  onSubmit,
}: {
  baseAmountToRefund: number;
  bills: ITransactionReversalBill[];
  defaultReason: string;
  reversalTypeName: string;
  footer: React.ReactElement;
  showBillsSection: boolean;
  onSubmit: (values: IReversalDetails) => void;
}) {
  const [amounts, setAmounts] = useState(() => [...bills]);
  const [reason, setReason] = useState(defaultReason);
  const format = useFormatter();

  const valueShouldBeEqualToTotal = {
    canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
      return typeof input === "string" && !status.disabled && status.visible;
    },

    shouldShowError(
      status: FormFieldStatusMeta,
      statusChanged: (keyof FormFieldStatusMeta)[]
    ): boolean {
      return (
        !status.disabled &&
        status.visible &&
        statusChanged.includes("modified") &&
        (status.touched || status.modified)
      );
    },

    evaluate: async () => {
      const isValid = equals(
        sum(amounts.map((a) => Number(a.amountToRefund))),
        baseAmountToRefund
      );

      return {
        isValid,
        message: isValid
          ? ""
          : `The amounts applied to the bills should be equal to ${format.number(
              baseAmountToRefund || 0,
              { style: "currency", currency: "USD" }
            )}`,
      };
    },
  };

  return (
    <VegaForm
      disableBlurValidation={true}
      onVegaFormSubmit={(e) => {
        e.preventDefault();
        onSubmit({ bills: amounts, reason });
      }}
    >
      <VegaFlex direction="col" gap="size-20">
        <PageCard
          variant="border"
          header={`${reversalTypeName} Details`}
          headerVariant="font-h5"
          subHeader={`Note a reason for ${reversalTypeName.toLowerCase()} this transaction${bills.length > 1 ? `, and assign ${reversalTypeName.toLowerCase()} amounts to each bill.` : "."}`}
          subHeaderVariant="font-footnote1-short"
        >
          {showBillsSection ? (
            <VegaCard variant="border" padding="size-20">
              <VegaGrid column={2} gap="size-20">
                <VegaFont variant="font-field-label-em">{`Total ${reversalTypeName} Amount`}</VegaFont>
                <VegaFont variant="font-field-label-em" textAlign="right">
                  <CurrencyFormat input={baseAmountToRefund} />
                </VegaFont>
                <>
                  {amounts
                    .filter((b) => gt(b.amount ?? 0, 0))
                    .map((b, i) => (
                      <BillReversalRow
                        key={`${b.billTypeName}=${i}`}
                        bill={b}
                        index={i}
                        value={b.amountToRefund.toString()}
                        setAmounts={setAmounts}
                        validationRule={[valueShouldBeEqualToTotal]}
                      />
                    ))}
                  <VegaFont variant="font-field-label-em">{`${reversalTypeName} amount remaining to apply to bills`}</VegaFont>
                  <VegaFont variant="font-field-label-em" textAlign="right">
                    <CurrencyFormat
                      input={subtract(
                        baseAmountToRefund,
                        sum(amounts.map((b) => Number(b.amountToRefund)))
                      )}
                    />
                  </VegaFont>
                </>
              </VegaGrid>
            </VegaCard>
          ) : null}
          <VegaTextarea
            id="reason"
            data-vega-form="reason"
            label={`Reason for ${reversalTypeName}`}
            required={true}
            value={reason}
            onVegaChange={(e) => setReason(e.detail)}
          ></VegaTextarea>
        </PageCard>
        {footer}
      </VegaFlex>
    </VegaForm>
  );
}
