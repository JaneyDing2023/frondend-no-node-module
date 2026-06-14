"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { IBill } from "@/types/Bill.types";
import { ICustomer } from "@/types/ICustomer";
import { PaymentResponse } from "@/types/PaymentResponse";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function SuccessModal({
  open,
  paymentResponse,
  onNext,
}: {
  open: boolean;
  paymentResponse?: PaymentResponse;
  onNext: VoidFunction;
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
          textPrimary="Payment Processed"
          textSecondary="View payment receipt or return to the dashboard."
        />
      </div>
      <ModalCard
        title="Successful!"
        subTitle={`Your payment has been processed successfully.${
          (paymentResponse?.accountSaved ?? true)
            ? ""
            : ` However, the account information was not saved to the customer for the following reason: ${paymentResponse?.accountSavedMessage}`
        }`}
        icon={<SuccessCircleCheck altText="Payment successful" />}
      />
      <div slot="modal-footer">
        <VegaFlex gap="size-12" justifyContent="end">
          <VegaButton
            label="Exit to Dashboard"
            onVegaClick={() => {
              setBillData([]);
              setCustomerData(null);
              setCustomerAccountData(null);
              push(`/${params.merchant}/transactions`);
            }}
            variant="secondary"
          />
          <VegaButton label="View Receipt" onVegaClick={onNext} />
        </VegaFlex>
      </div>
    </VegaModal>
  );
}
