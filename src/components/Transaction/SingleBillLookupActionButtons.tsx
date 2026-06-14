"use client";

import { getCustomerByMerchantCustomerId } from "@/app/api/CustomerActions";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { BillStatus, IBill, IMerchantBill } from "@/types/Bill.types";
import { ICustomer } from "@/types/ICustomer";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { equals, not, or } from "ramda";
import { useState } from "react";
import BillDetailModal from "../BillDetailModal/BillDetailModal";
import BillDetailButtonCircle from "../ManageBills/BillDetailButtonCircle";
import PayNowButtonCircle from "../ManageBills/PayNowButtonCircle";

export default function SingleBillLookupActionButtons({
  bill,
  onPayNowClick,
}: {
  bill: IBill;
  onPayNowClick: (value: boolean, bill: IBill) => void;
}) {
  const params = useParams<MerchantRoute>();
  const [billDetailModalOpen, setBillDetailModalOpen] =
    useState<boolean>(false);
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    null
  );
  const [customerAccountData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerAccountData,
    null
  );

  async function handlePayBillClick() {
    if (customerAccountData) {
      onPayNowClick(false, bill);
    } else {
      if (bill.merchantCustomerId !== "") {
        const customerDetail = await getCustomerByMerchantCustomerId(
          params.merchant as string,
          bill.merchantCustomerId || ""
        );

        setCustomerData(
          customerDetail.isSuccessful ? customerDetail.customer : null
        );
      }

      onPayNowClick(true, bill);
    }
  }

  return (
    <>
      <BillDetailButtonCircle onClick={() => setBillDetailModalOpen(true)} />
      {not(
        or(
          equals(BillStatus.Paid, bill.billStatus),
          equals(BillStatus.OverPaid, bill.billStatus)
        )
      ) ? (
        <PayNowButtonCircle onClick={handlePayBillClick} />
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
