"use client";

import { useSessionStorage } from "@/hooks/useSessionStorage";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaModal,
} from "@globalpayments/vega-react";
import { ReactNode, useState } from "react";
import PageHeader from "../Common/PageHeader";
import MultiManualBillPayment from "../Payment/MultiManualBillPayment";

export default function AddNewBill() {
  const [newBillModalOpen, setNewBillModalOpen] = useState<boolean>(false);
  const [header, setHeader] = useState<ReactNode>();

  const [, setCustomerData] = useSessionStorage(SessionStorageKey.CustomerData);
  const [, setCustomerAccountData] = useSessionStorage(
    SessionStorageKey.CustomerAccountData
  );

  return (
    <>
      <VegaCard padding="size-32" backgroundColor="bg-page">
        <VegaFlex direction="row" justifyContent="space-between">
          <PageHeader
            textPrimary="Create New Bill"
            textSecondary="Add another bill to your cart, or pay now."
            variant="font-h5"
          />
          <VegaButton
            label="New Bill"
            variant="secondary"
            icon="far fa-plus"
            onVegaClick={() => {
              setNewBillModalOpen(true);
            }}
          ></VegaButton>
        </VegaFlex>
      </VegaCard>
      {newBillModalOpen ? (
        <VegaModal
          open={newBillModalOpen}
          backdrop="static"
          handleClose={() => {
            setCustomerData(null);
            setCustomerAccountData(null);
            setNewBillModalOpen(false);
            return true;
          }}
          showCloseButton={false}
          size={{ XL: "50%" }}
        >
          <div slot="modal-title">{header}</div>
          <MultiManualBillPayment
            renderHeader={setHeader}
            setModalState={setNewBillModalOpen}
            onAdd={() => setNewBillModalOpen(false)}
          />
        </VegaModal>
      ) : null}
    </>
  );
}
