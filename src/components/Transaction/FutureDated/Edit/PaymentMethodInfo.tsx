import { usePaymentMethodIcon } from "@/hooks/usePaymentMethodIcon";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import {
  VegaBox,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { equals, not } from "ramda";

export default function PaymentMethodInfo({
  paymentMethod,
  lastFour,
  expiration,
}: {
  paymentMethod: PaymentMethod;
  lastFour: string;
  expiration: string;
}) {
  const paymentMethodIcon = usePaymentMethodIcon(paymentMethod);

  return (
    <>
      <VegaFlex direction="col" gap="size-2">
        <VegaFlex direction="row" gap="size-12" alignItems="center">
          <VegaIcon icon={paymentMethodIcon} size="size-24" />
          <VegaFont color="text-sidebar-link-hover" variant="font-field-value">
            {PaymentMethod[paymentMethod]} ending in {lastFour}
          </VegaFont>
        </VegaFlex>
        {not(equals(paymentMethod, PaymentMethod.ACH)) ? (
          <VegaBox padding={{ left: "size-40" }}>
            <VegaFont
              color="text-sidebar-link-hover"
              variant="font-field-value"
            >
              Expires on {expiration}
            </VegaFont>
          </VegaBox>
        ) : null}
      </VegaFlex>
    </>
  );
}
