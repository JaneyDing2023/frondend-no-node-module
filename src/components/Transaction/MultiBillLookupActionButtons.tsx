"use client";

import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { BillStatus, IBill, IMerchantBill } from "@/types/Bill.types";
import { and, append, equals, not, or } from "ramda";
import { useMemo, useState } from "react";
import BillDetailModal from "../BillDetailModal/BillDetailModal";
import AddToCartButtonCircle from "../ManageBills/AddToCartButtonCircle";
import BillDetailButtonCircle from "../ManageBills/BillDetailButtonCircle";

export default function MultiBillLookupActionButtions({
  bill,
}: {
  bill: IBill;
}) {
  const [billDetailModalOpen, setBillDetailModalOpen] =
    useState<boolean>(false);
  const [billData, setBillData] = useBillTransactionData();
  const isSelected = useMemo(() => {
    return billData
      ? billData.some((b) => equals(b.billId, bill.billId))
      : false;
  }, [billData, bill.billId]);

  return (
    <>
      <BillDetailButtonCircle onClick={() => setBillDetailModalOpen(true)} />
      {and(
        not(isSelected),
        not(
          or(
            equals(BillStatus.Paid, bill.billStatus),
            equals(BillStatus.OverPaid, bill.billStatus)
          )
        )
      ) ? (
        <AddToCartButtonCircle
          onClick={() => {
            setBillData(append(bill as IBill, billData));
          }}
        />
      ) : null}
      {billDetailModalOpen ? (
        <BillDetailModal
          bill={bill as IMerchantBill}
          open={billDetailModalOpen}
          onClose={() => {
            setBillDetailModalOpen(false);
          }}
        />
      ) : null}
    </>
  );
}
