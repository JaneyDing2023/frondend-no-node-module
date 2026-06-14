"use client";

import { getCustomerByMerchantCustomerId } from "@/app/api/CustomerActions";
import CurrencyFormat from "@/components/Common/CurrencyFormat";
import TransactionCustomerSelection from "@/components/Transaction/TransactionCustomerSelection";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { IBill } from "@/types/Bill.types";
import { ICustomer } from "@/types/ICustomer";
import { IMerchantBillConfiguration } from "@/types/configurations/IMerchantBillConfiguration";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaModal,
} from "@globalpayments/vega-react";
import { useFormatter } from "next-intl";
import { useParams } from "next/navigation";
import { equals, gt, isEmpty, length, map, not, pipe, sum } from "ramda";
import { ReactNode, useState } from "react";
import ManageBillsCard from "./ManageBillsCard";

const getTotalAmount = pipe(
  map((bill: IBill) => Number(bill.customAmount || bill.amount || 0)),
  sum
);

export default function ManageBills({
  merchantConfigurations,
  children,
}: {
  merchantConfigurations: IMerchantBillConfiguration;
  children: ReactNode;
}) {
  const [billData, setBillData] = useBillTransactionData();
  const [isSubmittingCustomer, setIsSubmittingCustomer] = useState(false);
  const [selectCustomerModalOpen, setSelectCustomerModalOpen] = useState(false);
  const { push } = useRouter();
  const format = useFormatter();
  const params = useParams<MerchantRoute>();
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    null
  );
  const [customerAccountData, setCustomerAccountData] = useSessionStorage(
    SessionStorageKey.CustomerAccountData,
    null
  );
  const notify = (title: string, message: string) => {
    VegaNotify.open({
      title,
      duration: 0,
      message,
      type: "error",
    });
  };

  const onPayBills = async () => {
    const totalAmount = getTotalAmount(billData);
    const minAmount = merchantConfigurations.minPaymentAmount ?? 0;
    const maxAmount = merchantConfigurations.maxPaymentAmount ?? 0;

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
      push(`/${params.merchant}/transactions/paymentsummary`);
    }
  };

  async function handlePayBillClick() {
    if (customerAccountData) {
      onPayBills();
    } else {
      const linkedBill = billData.find((x) => x.merchantCustomerId !== "");

      if (linkedBill) {
        const customerDetail = await getCustomerByMerchantCustomerId(
          params.merchant as string,
          linkedBill.merchantCustomerId || ""
        );

        setCustomerData(
          customerDetail.isSuccessful ? customerDetail.customer : null
        );
      }
      setSelectCustomerModalOpen(true);
    }
  }

  return (
    <>
      {merchantConfigurations.multipleBillPaymentsAllowed &&
      not(isEmpty(billData)) ? (
        <>
          <VegaCard padding="size-24" backgroundColor="bg-page">
            <VegaFlex direction="col" gap="size-20">
              {billData.map((bill: IBill) => (
                <ManageBillsCard
                  key={bill.billId ?? bill.id}
                  bill={bill}
                  merchantConfiguration={merchantConfigurations}
                />
              ))}
            </VegaFlex>
            <VegaFlex justifyContent="end">
              <VegaBox
                padding={{
                  top: "size-16",
                }}
              >
                <VegaFont variant="font-h4">
                  {`Subtotal (${length(billData)} ${
                    equals(length(billData), 1) ? "bill" : "bills"
                  }): `}{" "}
                  <CurrencyFormat input={getTotalAmount(billData)} />
                </VegaFont>
              </VegaBox>
            </VegaFlex>
          </VegaCard>
          <VegaFlex direction="row" justifyContent="end" gap="size-8">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={() => {
                setCustomerData(null);
                setCustomerAccountData(null);
                setBillData([]);
                push(`/${params.merchant}/transactions`);
              }}
            />
            <VegaButton
              variant="primary"
              disabled={isEmpty(billData)}
              label={equals(length(billData), 1) ? "Pay Bill" : "Pay Bills"}
              onVegaClick={() => {
                handlePayBillClick();
              }}
            />
          </VegaFlex>
        </>
      ) : null}
      {children}
      {selectCustomerModalOpen ? (
        <VegaModal
          open={selectCustomerModalOpen}
          backdrop="static"
          handleClose={() => {
            setCustomerData(null);
            setCustomerAccountData(null);
            setSelectCustomerModalOpen(false);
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
                    setCustomerData(null);
                    setCustomerAccountData(null);
                    setSelectCustomerModalOpen(false);
                  }}
                ></VegaButton>
                <VegaButton
                  label={gt(length(billData), 1) ? "Pay Bills" : "Pay Bill"}
                  onVegaClick={onPayBills}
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
