import { usePaymentMethodValidation } from "@/hooks/usePaymentMethodValidation";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { IFutureDatedTransaction } from "@/types/FutureDatedTransaction.types";
import {
  VegaBox,
  VegaButtonCircle,
  VegaFlex,
  VegaFont,
} from "@globalpayments/vega-react";
import { useEffect } from "react";

export default function PaymentMethodInfoBox({
  transaction,
  merchantConfigs,
  amount,
  onDelete,
  setInvalid,
}: {
  transaction: IFutureDatedTransaction;
  merchantConfigs: IMerchantPaymentConfiguration;
  amount: number;
  onDelete: VoidFunction;
  setInvalid: (value: boolean) => void;
}) {
  const [paymentMethodInvalid, disabledText] = usePaymentMethodValidation(
    transaction.account.paymentMethod,
    merchantConfigs,
    amount
  );

  useEffect(() => {
    setInvalid(paymentMethodInvalid);
  }, [paymentMethodInvalid, setInvalid]);

  return (
    <VegaFlex direction="col" gap="size-8">
      <VegaBox
        padding={{ x: "size-20", y: "size-16" }}
        backgroundColor={
          paymentMethodInvalid ? "bg-accent6-tertiary" : "bg-primary"
        }
        borderStyle="solid"
        borderColor={
          paymentMethodInvalid
            ? "border-color-danger-hover"
            : "border-color-divider-secondary"
        }
        corners="rounded-12"
      >
        <VegaFlex direction="row" justifyContent="space-between">
          <VegaFlex
            direction="row"
            justifyContent="start"
            gap="size-8"
            alignItems="center"
          >
            <VegaFont variant="font-btn-label">
              {PaymentMethod[transaction.account.paymentMethod]}
            </VegaFont>
            <VegaFont variant="font-p2-short">
              {`ending in ${transaction.account.accountLastFour}`}
            </VegaFont>
          </VegaFlex>
          <VegaButtonCircle
            icon="fa-regular fa-trash-can-xmark"
            iconColor="text-link"
            label="Delete"
            danger={true}
            variant="icon-only"
            size="small"
            onVegaClick={onDelete}
          />
        </VegaFlex>
      </VegaBox>
      {paymentMethodInvalid ? (
        <>
          <VegaFont
            color="text-danger-link-active"
            variant="font-field-label-sm"
          >
            {disabledText}
          </VegaFont>
        </>
      ) : null}
    </VegaFlex>
  );
}
