"use client";

import { IBill } from "@/types/Bill.types";
import { useState } from "react";
import BillCard from "../BillCard/BillCard";
import ManagePartialPaymentBillsHeader from "../ManageBills/ManagePartialPaymentBillsHeader";
import SingleBillLookupActionButtons from "./SingleBillLookupActionButtons";

export default function SingleBillLookupBillCard({
  defaultBill,
  onPayNowClick,
  canEditAmount,
}: {
  defaultBill: IBill;
  onPayNowClick: (value: boolean, bill: IBill) => void;
  canEditAmount: boolean;
}) {
  const [bill, setBill] = useState<IBill>(defaultBill);

  return (
    <>
      <BillCard
        bill={bill}
        key={bill.billId}
        actionsSlot={
          <SingleBillLookupActionButtons
            bill={bill}
            onPayNowClick={onPayNowClick}
          />
        }
        secondarySubTitleSlot={
          canEditAmount ? (
            <ManagePartialPaymentBillsHeader
              bill={bill}
              updateBill={(updatedBill: IBill) => setBill(updatedBill)}
            />
          ) : null
        }
      />
    </>
  );
}
