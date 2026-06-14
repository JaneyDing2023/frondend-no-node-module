"use client";

import ProgressTracker from "@/components/ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import SingleBillEntryContent from "./SingleBillEntryContent";

export const singleBillEntrySteps = ["Bill Setup", "Select Customer"];

export default function SingleBillEntryModal() {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  const [, setBillData] = useBillTransactionData();
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    null
  );
  const [, setCustomerAccountData] = useSessionStorage<ICustomerAccount | null>(
    SessionStorageKey.CustomerAccountData,
    null
  );

  return (
    <VegaModalWrapper
      onClose={() => {
        setBillData([]);
        setCustomerData(null);
        setCustomerAccountData(null);
        push(`/${params.merchant}/transactions`);
      }}
      contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) => (
        <ProgressTracker
          contentSlot={(
            step: number,
            setStep: SetStepDispatcher,
            setAllStepsComplete: VoidFunction,
            setHeader: SetHeaderDispatcher,
            setSubHeader: SetSubHeaderDispatcher
          ) => (
            <SingleBillEntryContent
              onCancel={onCancel}
              onDone={() => {
                onFinish();
                push(`/${params.merchant}/transactions/paymentsummary`);
              }}
              step={step}
              setStep={setStep}
              setAllComplete={setAllStepsComplete}
              setHeader={setHeader}
              setSubHeader={setSubHeader}
            />
          )}
          headerSlot={(children) => <div slot="modal-title">{children}</div>}
          steps={singleBillEntrySteps}
        />
      )}
    />
  );
}
