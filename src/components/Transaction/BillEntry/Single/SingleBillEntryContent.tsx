"use client";

import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { VegaButton, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import { head } from "ramda";
import { useEffect, useState } from "react";
import TransactionBillEntry from "../../TransactionBillEntry";
import TransactionCustomerSelection from "../../TransactionCustomerSelection";

export default function SingleBillEntryContent({
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
  onDone,
}: {
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
  onDone: VoidFunction;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingBill, setIsSubmittingBill] = useState(false);
  const [isSubmittingCustomer, setIsSubmittingCustomer] = useState(false);
  const [billData] = useBillTransactionData();
  const [customerAccountData] = useSessionStorage<ICustomerAccount | null>(
    SessionStorageKey.CustomerAccountData,
    null
  );

  useEffect(() => {
    setHeader("New Bill");
    setSubHeader("Setup a new bill to pay instantly.");
  }, [setHeader, setSubHeader]);

  return (
    <>
      {step === 0 && (
        <TransactionBillEntry
          renderHeader={() => {}}
          onNext={() => setStep(1)}
          defaultBill={head(billData)}
          multiBill={false}
          setIsLoading={setIsLoading}
          setIsSubmitting={setIsSubmittingBill}
          footer={
            <VegaFlex direction="row" gap="size-12" justifyContent="end">
              {isLoading ? (
                <>
                  <VegaSkeleton
                    animated={true}
                    type="ellipse"
                    height="40px"
                    width="107px"
                  />
                  <VegaSkeleton
                    animated={true}
                    type="ellipse"
                    height="40px"
                    width="103px"
                  />
                </>
              ) : (
                <>
                  <VegaButton
                    variant="secondary"
                    label="Cancel"
                    onVegaClick={() => {
                      onCancel();
                    }}
                  ></VegaButton>
                  <VegaButton
                    label="Next"
                    icon="fa-regular fa-chevron-right"
                    iconAlign="right"
                    type="submit"
                    loading={isSubmittingBill}
                  ></VegaButton>
                </>
              )}
            </VegaFlex>
          }
        />
      )}
      {step === 1 && !customerAccountData && (
        <TransactionCustomerSelection
          renderHeader={() => {}}
          setIsSubmitting={setIsSubmittingCustomer}
          footer={
            <VegaFlex
              direction="row"
              gap="size-16"
              justifyContent="space-between"
            >
              <VegaButton
                variant="secondary"
                label="Cancel"
                onVegaClick={() => {
                  onCancel();
                }}
              ></VegaButton>
              <VegaFlex direction="row" justifyContent="end" gap="size-8">
                <VegaButton
                  variant="secondary"
                  label="Back"
                  icon="fa-solid fa-chevron-left"
                  onVegaClick={() => {
                    setStep(0);
                    setIsSubmittingBill(false);
                  }}
                  type="button"
                ></VegaButton>
                <VegaButton
                  label="Pay Bill"
                  type="submit"
                  loading={isSubmittingCustomer}
                  onVegaClick={() => {
                    setAllComplete();
                    onDone();
                  }}
                ></VegaButton>
              </VegaFlex>
            </VegaFlex>
          }
        />
      )}
    </>
  );
}
