"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import PageCard from "@/components/Page/PageCard";
import {
  VegaBox,
  VegaCard,
  VegaFont,
  VegaTable,
  VegaTableCell,
  VegaTableRow,
} from "@globalpayments/vega-react";
import { sum } from "ramda";
import { ITransactionReversalBill } from "./TransactionReversal.types";

export default function ReversalReview({
  baseAmountToRefund,
  chargeFees,
  feeAmountToRefund,
  bills,
  reversalTypeName,
  footer,
  showBillsSection,
}: {
  baseAmountToRefund: number;
  chargeFees: boolean;
  feeAmountToRefund: number;
  bills: ITransactionReversalBill[];
  reversalTypeName: string;
  footer: React.ReactElement;
  showBillsSection: boolean;
}) {
  return (
    <>
      <PageCard
        variant="border"
        header={`Review ${reversalTypeName} Information`}
        headerVariant="font-h5"
        subHeader={`Review the information you've entered. If everything looks correct, select "${reversalTypeName} Transaction" to complete this action.`}
        subHeaderVariant="font-footnote1-short"
      >
        <VegaCard variant="border" style={{ overflow: "hidden" }}>
          <VegaTable showHeader={false}>
            <VegaTableRow rowKey="base">
              <VegaTableCell>
                <VegaFont>{`Base Amount ${reversalTypeName}ed`}</VegaFont>
              </VegaTableCell>
              <VegaTableCell textAlign="right">
                <VegaFont>
                  <CurrencyFormat input={baseAmountToRefund} />
                </VegaFont>
              </VegaTableCell>
            </VegaTableRow>
            {showBillsSection
              ? bills.map((b, i) => (
                  <VegaTableRow key={i.toString()} rowKey={i.toString()}>
                    <VegaTableCell>
                      <VegaBox padding={{ left: "size-40" }}>
                        <VegaFont variant="font-footnote1-short">
                          {`${b.billTypeName} ${reversalTypeName}ed`}
                        </VegaFont>
                      </VegaBox>
                    </VegaTableCell>
                    <VegaTableCell textAlign="right">
                      <VegaFont variant="font-footnote1-short">
                        <CurrencyFormat input={Number(b.amountToRefund)} />
                      </VegaFont>
                    </VegaTableCell>
                  </VegaTableRow>
                ))
              : null}
            {chargeFees ? (
              <VegaTableRow rowKey="fee">
                <VegaTableCell>
                  <VegaFont>{`Fee Amount ${reversalTypeName}ed`}</VegaFont>
                </VegaTableCell>
                <VegaTableCell textAlign="right">
                  <VegaFont>
                    <CurrencyFormat input={feeAmountToRefund} />
                  </VegaFont>
                </VegaTableCell>
              </VegaTableRow>
            ) : null}
            <VegaTableRow rowKey="total">
              <VegaTableCell>
                <VegaFont variant="font-field-label-em">
                  {`Total ${reversalTypeName}ed Amount`}
                </VegaFont>
              </VegaTableCell>
              <VegaTableCell textAlign="right">
                <VegaFont variant="font-field-label-em">
                  <CurrencyFormat
                    input={sum([
                      baseAmountToRefund,
                      chargeFees ? feeAmountToRefund : 0,
                    ])}
                  />
                </VegaFont>
              </VegaTableCell>
            </VegaTableRow>
          </VegaTable>
        </VegaCard>
      </PageCard>
      {footer}
    </>
  );
}
