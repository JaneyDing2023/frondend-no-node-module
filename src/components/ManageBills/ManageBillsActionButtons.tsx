"use client";

import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { IBill, IMerchantBill } from "@/types/Bill.types";
import { IMerchantBillConfiguration } from "@/types/configurations/IMerchantBillConfiguration";
import { equals, filter, not } from "ramda";
import { useState } from "react";
import BillDetailModal from "../BillDetailModal/BillDetailModal";
import BillEditModal from "../BillEditModal/BillEditModal";
import BillDetailButtonCircle from "./BillDetailButtonCircle";
import EditBillButtonCircle from "./EditBillButtonCircle";
import RemoveFromCartButtonCircle from "./RemoveFromCartButtonCircle";

export default function ManageBillsActionButtons({
  merchantConfiguration,
  bill,
  allowEdit,
}: {
  merchantConfiguration: IMerchantBillConfiguration;
  bill: IBill;
  allowEdit: boolean;
}) {
  const [billData, setBillData] = useBillTransactionData();
  const [billDetailModalOpen, setBillDetailModalOpen] =
    useState<boolean>(false);
  const [billEditModalOpen, setBillEditModalOpen] = useState<boolean>(false);

  const removeBill = (id?: string | number) => {
    let filtered: IBill[] = [];
    if (typeof id === "number") {
      filtered = filter(
        (bill: IBill) => not(equals(bill.billId, id)),
        billData
      );
      setBillData(filtered);
    } else {
      filtered = filter((bill: IBill) => not(equals(bill.id, id)), billData);
      setBillData(filtered);
    }
  };

  return (
    <>
      <BillDetailButtonCircle onClick={() => setBillDetailModalOpen(true)} />
      {merchantConfiguration.isAcceptingBlindPayments ? (
        <EditBillButtonCircle onClick={() => setBillEditModalOpen(true)} />
      ) : null}
      <RemoveFromCartButtonCircle
        onClick={() => removeBill(bill.id ?? bill.billId)}
      />
      {billDetailModalOpen ? (
        <BillDetailModal
          bill={bill as IMerchantBill}
          open={billDetailModalOpen}
          onClose={() => {
            setBillDetailModalOpen(false);
          }}
        />
      ) : null}
      {billEditModalOpen ? (
        <BillEditModal
          canEditAmount={allowEdit}
          bill={bill}
          onClose={() => {
            setBillEditModalOpen(false);
          }}
          open={billEditModalOpen}
        />
      ) : null}
    </>
  );
}
