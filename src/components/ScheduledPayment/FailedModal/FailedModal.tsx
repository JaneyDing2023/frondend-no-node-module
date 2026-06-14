"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import FailedCircleX from "@/components/images/FailedCircleX";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { IBill } from "@/types/Bill.types";
import { ICustomer } from "@/types/ICustomer";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function FailedModal({
  open,
  message,
  onTryAgain,
  onBack,
}: {
  open: boolean;
  message: string;
  onTryAgain: VoidFunction;
  onBack: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const [, setBillData] = useSessionStorage<IBill[]>(
    SessionStorageKey.BillData
  );
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData
  );
  const [, setCustomerAccountData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerAccountData
  );
  return (
    <VegaModal
      open={open}
      size={{ L: "40%" }}
      backdrop="static"
      handleClose={() => {
        setBillData([]);
        setCustomerData(null);
        setCustomerAccountData(null);
        push(`/${params.merchant}/transactions`);
        return false;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Payment Scheduling Error"
          textSecondary={`Click "Try Again" below if you want to try processing the payment again. If you need to change or edit how you're paying, click "Back". If you want to stop this transaction and go back to the Transactions page, click "Cancel".`}
        />
      </div>
      <ModalCard
        titleAlignment="center"
        subTitleAlignment="center"
        title="The payment method was declined."
        subTitle={`Message Received: ${message}`}
        icon={<FailedCircleX altText="Scheduling Payment failed" />}
      />
      <VegaFlex justifyContent="space-between" gap="size-12" margin="size-8">
        <VegaButton
          label="Cancel"
          variant="secondary"
          onVegaClick={() => {
            setBillData([]);
            setCustomerData(null);
            setCustomerAccountData(null);
            push(`/${params.merchant}/transactions`);
          }}
        />
        <VegaFlex justifyContent="end" gap="size-8">
          <VegaButton
            label="Back"
            variant="secondary"
            onVegaClick={onBack}
            icon="fa-solid fa-chevron-left"
          />
          <VegaButton
            label="Try Again"
            variant="primary"
            icon="fa-solid fa-rotate-right"
            onVegaClick={onTryAgain}
          />
        </VegaFlex>
      </VegaFlex>
    </VegaModal>
  );
}
