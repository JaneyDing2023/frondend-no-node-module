"use client";

import { IScheduledPaymentAccount } from "@/app/api/types/ScheduledPayment.types";
import { VegaCard, VegaFlex, VegaFont } from "@globalpayments/vega-react";
import ScheduledPaymentPaymentAccount from "./ScheduledPaymentPaymentAccount";

export default function ScheduledPaymentPaymentMethodCard({
  primaryAccount,
  secondaryAccount,
}: {
  primaryAccount: IScheduledPaymentAccount;
  secondaryAccount?: IScheduledPaymentAccount;
}) {
  return (
    <VegaCard padding="size-32">
      <VegaFlex gap="size-16" direction="col">
        <VegaFlex direction="col">
          <VegaFont color="text-sidebar-link-hover" variant="font-h5">
            Payment Methods
          </VegaFont>
          <VegaFont color="text-secondary">
            Below is a list of the payment methods.
          </VegaFont>
        </VegaFlex>
        <ScheduledPaymentPaymentAccount
          paymentAccount={primaryAccount}
          isPrimaryAccount={true}
        />
        {secondaryAccount ? (
          <ScheduledPaymentPaymentAccount
            paymentAccount={secondaryAccount}
            isPrimaryAccount={false}
          />
        ) : null}
      </VegaFlex>
    </VegaCard>
  );
}
