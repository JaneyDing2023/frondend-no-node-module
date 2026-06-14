"use client";

import TransactionBillEntry from "@/components/Transaction/TransactionBillEntry";
import TransactionCustomerSelection from "@/components/Transaction/TransactionCustomerSelection";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useRouter } from "@/i18n/navigation";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaButton,
  VegaFlex,
  VegaProgressTracker,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { head } from "ramda";
import { ReactNode, useState } from "react";
import { useSessionStorage } from "../../hooks/useSessionStorage";

const steps = ["Bill Setup", "Select Customer"];

export default function SingleManualBillPayment({
  renderHeader,
  setModalState,
}: {
  renderHeader: (node: ReactNode) => void;
  setModalState: (value: boolean) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingBill, setIsSubmittingBill] = useState(false);
  const [isSubmittingCustomer, setIsSubmittingCustomer] = useState(false);
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(steps);
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    null
  );
  const [, setCustomerAccountData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerAccountData
  );
  const [billData, setBillData] = useBillTransactionData();
  const [customerAccountData] = useSessionStorage<ICustomerAccount | null>(
    SessionStorageKey.CustomerAccountData,
    null
  );
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  const handleStepForward = () => {
    if (customerAccountData) {
      push(`/${params.merchant}/transactions/paymentsummary`);
    } else {
      setStep((step) => Math.min(step + 1, steps.length - 1));
    }
  };

  const handleStepBack = () => {
    setIsSubmittingBill(false);
    setStep((step) => Math.max(step - 1, 0));
  };

  const handleCancel = () => {
    setBillData([]);
    setCustomerData(null);
    setCustomerAccountData(null);
    setModalState(false);
  };

  return (
    <VegaFlex direction="col" gap="size-12">
      <VegaProgressTracker
        canClickStep={false}
        direction="horizontal"
        current={step}
        steps={steps}
        completedSteps={completedSteps}
      />
      {step === 0 && (
        <TransactionBillEntry
          renderHeader={renderHeader}
          onNext={handleStepForward}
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
                    onVegaClick={handleCancel}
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
          renderHeader={renderHeader}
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
                onVegaClick={handleCancel}
              ></VegaButton>
              <VegaFlex direction="row" justifyContent="end" gap="size-8">
                <VegaButton
                  variant="secondary"
                  label="Back"
                  icon="fa-solid fa-chevron-left"
                  onVegaClick={handleStepBack}
                  type="button"
                ></VegaButton>
                <VegaButton
                  label="Pay Bill"
                  type="submit"
                  loading={isSubmittingCustomer}
                  onVegaClick={() => setAllComplete()}
                ></VegaButton>
              </VegaFlex>
            </VegaFlex>
          }
        />
      )}
    </VegaFlex>
  );
}
