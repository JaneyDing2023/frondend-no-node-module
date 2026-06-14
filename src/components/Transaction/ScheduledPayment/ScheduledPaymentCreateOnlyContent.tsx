"use client";

import PageHeader from "@/components/Common/PageHeader";
import ExclamationStop from "@/components/images/ExclamationStop";
import EmptyStateCard from "@/components/ModalCard/EmptyStateCard";
import { VegaFlex } from "@globalpayments/vega-react";
import CreateScheduledPaymentButton from "./CreateScheduledPaymentButton";

export default function ScheduledPaymentCreateOnlyContent() {
  return (
    <VegaFlex direction="col" gap="size-32">
      <VegaFlex
        gap="size-16"
        justifyContent="space-between"
        alignItems="center"
      >
        <PageHeader
          textPrimary="Create Scheduled Payments"
          textSecondary="Create new scheduled payments for your customers."
          variant="font-h5"
        />
        <CreateScheduledPaymentButton />
      </VegaFlex>
      <EmptyStateCard
        title="You do not have view permissions."
        subTitle="You do not have permission to view scheduled payments. Please contact your administrator if you believe this is an error."
        icon={<ExclamationStop />}
        variant="border"
      />
    </VegaFlex>
  );
}
