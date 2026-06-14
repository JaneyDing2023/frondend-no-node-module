"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { ICustomer } from "@/types/ICustomer";
import { ScheduledPaymentResponse } from "@/types/ScheduledPaymentResponse";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function SuccessModal({
  open,
  futurePaymentDate,
  scheduledPaymentResponse,
}: {
  open: boolean;
  futurePaymentDate: string | undefined;
  scheduledPaymentResponse?: ScheduledPaymentResponse;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const [, setBillData] = useBillTransactionData();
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
          textPrimary="Payment Scheduled"
          textSecondary="View your payment, or return to the Transactions page."
        />
      </div>
      <ModalCard
        title="Successful!"
        subTitle={`Your payment has been scheduled to be processed on ${futurePaymentDate}.${
          (scheduledPaymentResponse?.accountSaved ?? true)
            ? ""
            : ` However, the account information was not saved to the customer for the following reason: ${scheduledPaymentResponse?.accountSavedMessage}`
        }`}
        icon={<SuccessCircleCheck altText="Payment Scheduled successfully" />}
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
          <VegaButton
            label="View Future Dated Payment"
            onVegaClick={() => {
              setBillData([]);
              setCustomerData(null);
              setCustomerAccountData(null);
              push(
                `/${params.merchant}/transactions/futuredated/${scheduledPaymentResponse?.futureDatedPaymentID ?? 0}/details`
              );
            }}
          />
        </VegaFlex>
      </div>
    </VegaModal>
  );
}
