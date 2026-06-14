"use client";

import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { IBill } from "@/types/Bill.types";
import { any, equals, filter, not } from "ramda";
import { useMemo } from "react";
import BillCard from "../BillCard/BillCard";
import MultiBillLookupActionButtions from "./MultiBillLookupActionButtons";

export default function MultiBillLookup({ bills }: { bills: IBill[] }) {
  const [billData] = useBillTransactionData();
  const filteredBills = useMemo(
    () =>
      filter(
        (x: IBill) => not(any((b) => equals(x.billId, b.billId), billData)),
        bills
      ),
    [bills, billData]
  );

  return filteredBills.map((bill) => {
    return (
      <BillCard
        bill={bill}
        key={bill.billId}
        actionsSlot={<MultiBillLookupActionButtions bill={bill} />}
      />
    );
  });
}
