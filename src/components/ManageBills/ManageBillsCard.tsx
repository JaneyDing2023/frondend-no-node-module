"use client";

import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { IBill } from "@/types/Bill.types";
import { IMerchantBillConfiguration } from "@/types/configurations/IMerchantBillConfiguration";
import BillCard from "../BillCard/BillCard";
import ManageBillsActionButtons from "./ManageBillsActionButtons";
import ManagePartialPaymentBillsHeader from "./ManagePartialPaymentBillsHeader";

export default function ManageBillsCard({
  bill,
  merchantConfiguration,
}: {
  bill: IBill;
  merchantConfiguration: IMerchantBillConfiguration;
}) {
  const [bills, setBillData] = useBillTransactionData();
  const updateBill = (updatedBill: IBill) => {
    setBillData(bills.map((x) => (x.billId === bill.billId ? updatedBill : x)));
  };

  return (
    <BillCard
      bill={bill}
      key={bill.billId ?? bill.id}
      actionsSlot={
        <ManageBillsActionButtons
          merchantConfiguration={merchantConfiguration}
          bill={bill}
          allowEdit={
            (merchantConfiguration.allowBillAmountToBeEdited &&
              !merchantConfiguration.isAcceptingBlindPayments) ||
            merchantConfiguration.isAcceptingBlindPayments
          }
        />
      }
      secondarySubTitleSlot={
        merchantConfiguration.allowBillAmountToBeEdited &&
        !merchantConfiguration.isAcceptingBlindPayments ? (
          <ManagePartialPaymentBillsHeader
            bill={bill}
            updateBill={updateBill}
          />
        ) : null
      }
    />
  );
}
