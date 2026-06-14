"use client";

import { IScheduledPaymentAccount } from "@/app/api/types/ScheduledPayment.types";
import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";

export default function ScheduledPaymentPaymentAccount({
  paymentAccount,
  isPrimaryAccount,
}: {
  paymentAccount: IScheduledPaymentAccount;
  isPrimaryAccount: boolean;
}) {
  return (
    <VegaCard
      padding={{
        top: "size-16",
        right: "size-20",
        bottom: "size-16",
        left: "size-20",
      }}
      backgroundColor="bg-primary"
      variant="border"
    >
      <VegaFlex direction="row" justifyContent="space-between" gap="size-8">
        <VegaFlex direction="row" gap="size-8" alignItems="stretch">
          <VegaBox padding={{ top: "size-4" }}>
            {isPrimaryAccount ? (
              <VegaIcon icon="fas fa-star" color="text-link" />
            ) : (
              // <VegaTooltip text="Make Primary" disableInteractive={true}>
              <VegaIcon icon="far fa-star" color="text-link" />
              // </VegaTooltip>
            )}
          </VegaBox>

          <VegaFlex direction="col" justifyContent="center" gap="size-4">
            <VegaBox>
              <VegaFont
                color="text-sidebar-link-hover"
                variant="font-btn-label"
              >
                {FriendlyPaymentMethod({
                  paymentMethod:
                    paymentAccount.paymentMethod ?? PaymentMethod.Unassigned,
                })}
              </VegaFont>
              <VegaFont color="text-sidebar-link-hover" variant="font-p2-short">
                {" "}
                ending in {paymentAccount.accountLastFour}
              </VegaFont>
            </VegaBox>

            {isPrimaryAccount ? (
              <VegaFont
                color="text-sidebar-link-hover"
                variant="font-field-label-sm"
              >
                Primary Payment Method
              </VegaFont>
            ) : null}
          </VegaFlex>
        </VegaFlex>

        {/* <VegaFlex direction="row" gap="size-12" alignItems="center">
          <VegaIcon icon="far fa-pen-to-square" color="text-link"></VegaIcon>
          <VegaIcon icon="far fa-arrows-repeat" color="text-link"></VegaIcon>
          {!isPrimaryAccount ? (
            <VegaIcon
              icon="far fa-trash-xmark"
              color="text-danger-link-active"
            />
          ) : null}
        </VegaFlex> */}
      </VegaFlex>
    </VegaCard>
  );
}
