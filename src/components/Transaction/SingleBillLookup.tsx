"use client";

import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { IBill } from "@/types/Bill.types";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { ICustomer } from "@/types/ICustomer";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaButton,
  VegaFlex,
  VegaFont,
  VegaModal,
} from "@globalpayments/vega-react";
import { useFormatter } from "next-intl";
import { useParams } from "next/navigation";
import { map, pipe, sum } from "ramda";
import { useState } from "react";
import SingleBillLookupBillCard from "./SingleBillLookupBillCard";
import TransactionCustomerSelection from "./TransactionCustomerSelection";

const getTotalAmount = pipe(
  map((bill: IBill) => Number(bill.customAmount || bill.amount || 0)),
  sum
);

export default function SingleBillLookup({
  bills,
  minPaymentAmount,
  maxPaymentAmount,
  canEditAmount,
}: {
  bills: IBill[];
  minPaymentAmount: number;
  maxPaymentAmount: number;
  canEditAmount: boolean;
}) {
  const [selectCustomerModalOpen, setSelectCustomerModalOpen] = useState(false);
  const [isSubmittingCustomer, setIsSubmittingCustomer] = useState(false);
  const [, setBillData] = useBillTransactionData();
  const [selectedBill, setSelectedBill] = useState<IBill>();
  const { push } = useRouter();
  const format = useFormatter();
  const params = useParams<MerchantRoute>();
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData
  );

  const notify = (title: string, message: string) => {
    VegaNotify.open({
      title,
      duration: 0,
      message,
      type: "error",
    });
  };

  const onPayBills = async (bill: IBill) => {
    const totalAmount = getTotalAmount([bill]);
    const minAmount = minPaymentAmount ?? 0;
    const maxAmount = maxPaymentAmount ?? 0;

    if (totalAmount < minAmount || totalAmount > maxAmount) {
      notify(
        "",
        `The total bill amount should be between ${format.number(minAmount, {
          style: "currency",
          currency: "USD",
        })} and ${format.number(maxAmount, {
          style: "currency",
          currency: "USD",
        })}.`
      );
    } else {
      setBillData([bill]);
      push(`/${params.merchant}/transactions/paymentsummary`);
    }
  };

  const handlePayNow = async (isOpen: boolean, bill: IBill) => {
    setSelectedBill(bill);
    if (isOpen) {
      setSelectCustomerModalOpen(isOpen);
    } else {
      await onPayBills(bill);
    }
  };

  const handleCancel = () => {
    setSelectCustomerModalOpen(false);
    setCustomerData(null);
    setBillData([]);
    setIsSubmittingCustomer(false);
  };

  return (
    <>
      {bills.map((bill) => (
        <SingleBillLookupBillCard
          key={bill.billId}
          defaultBill={bill}
          onPayNowClick={handlePayNow}
          canEditAmount={canEditAmount}
        />
      ))}
      {selectCustomerModalOpen ? (
        <VegaModal
          open={selectCustomerModalOpen}
          backdrop="static"
          handleClose={() => {
            handleCancel();
            return true;
          }}
        >
          <div slot="modal-title">
            <VegaFlex direction="col" gap="size-4">
              <VegaFont variant="font-h4" color="text-primary">
                Search Customer{" "}
                <VegaFont variant="font-h4" color="text-secondary">
                  (optional)
                </VegaFont>
              </VegaFont>
              <VegaFont variant="font-p2-short" color="text-secondary">
                Select a customer to access their stored payment methods.
              </VegaFont>
            </VegaFlex>
          </div>
          <TransactionCustomerSelection
            setIsSubmitting={setIsSubmittingCustomer}
            footer={
              <VegaFlex direction="row" gap="size-16" justifyContent="end">
                <VegaButton
                  variant="secondary"
                  label="Cancel"
                  onVegaClick={() => {
                    handleCancel();
                  }}
                ></VegaButton>
                <VegaButton
                  label="Pay Bill"
                  onVegaClick={() => {
                    setIsSubmittingCustomer(true);
                    onPayBills(selectedBill!);
                  }}
                  loading={isSubmittingCustomer}
                ></VegaButton>
              </VegaFlex>
            }
          />
        </VegaModal>
      ) : null}
    </>
  );
}
