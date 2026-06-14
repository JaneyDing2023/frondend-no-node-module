"use client";

import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButton } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function CreateScheduledPaymentButton() {
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  return (
    <VegaButton
      icon="far fa-plus"
      label="Create Scheduled Payment"
      onVegaClick={() => {
        push(`/${params.merchant}/transactions/scheduledpayments/add`);
      }}
    />
  );
}
