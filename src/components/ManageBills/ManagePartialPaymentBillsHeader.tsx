"use client";

import { IBill } from "@/types/Bill.types";
import { VegaBox, VegaFont } from "@globalpayments/vega-react";
import { useState } from "react";
import CurrencyInput from "../Common/CurrencyInput/CurrencyInput";

export default function ManagePartialPaymentBillsHeader({
  bill,
  updateBill,
}: {
  bill: IBill;
  updateBill: (bill: IBill) => void;
}) {
  const [customAmount, setCustomAmount] = useState(
    bill.customAmount ?? bill.amount ?? "0"
  );

  return (
    <>
      <VegaBox justifySelf="end" alignSelf="center">
        <VegaFont variant="font-footnote1-short">Today&apos;s Payment</VegaFont>
      </VegaBox>
      <VegaBox width="50%">
        <CurrencyInput
          id="customAmount"
          data-vega-form="customAmount"
          size="small"
          onVegaChange={(e) => setCustomAmount(e.detail)}
          onVegaBlur={() => {
            updateBill({ ...bill, customAmount: customAmount });
          }}
          value={customAmount}
        />
      </VegaBox>
    </>
  );
}
