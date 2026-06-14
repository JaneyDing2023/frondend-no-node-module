"use client";

import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useRouter } from "@/i18n/navigation";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaAccordion,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
} from "@globalpayments/vega-react";
import { useFormatter } from "next-intl";
import { useParams } from "next/navigation";
import { add } from "ramda";
import { useSessionStorage } from "../../hooks/useSessionStorage";
import { SessionStorageKey } from "../../types/enums/SessionStorageKey";
import HorizontalRule from "../Common/HorizontalRule";

export default function ItemizedBill({
  amount,
  chargeConvenienceFee,
  convenienceFeeAmount,
  payButtonDisabled,
  cancelButtonDisabled,
  convenienceFeeLabel,
  submitPaymentButtonText,
  buttonIdText,
}: {
  amount?: number;
  convenienceFeeAmount?: number;
  chargeConvenienceFee: boolean;
  payButtonDisabled: boolean;
  cancelButtonDisabled: boolean;
  convenienceFeeLabel: string;
  submitPaymentButtonText: string;
  buttonIdText: string;
}) {
  const router = useRouter();
  const format = useFormatter();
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

  const getCurrencyText = (input: number | undefined) => {
    if (input === undefined) {
      return "Pending...";
    }
    return format.number(input, { style: "currency", currency: "USD" });
  };

  const getSubtotalText = () => {
    if (chargeConvenienceFee && convenienceFeeAmount === undefined) {
      return "Pending...";
    } else if (convenienceFeeAmount) {
      const subtotal = add(convenienceFeeAmount, amount ?? 0);
      return getCurrencyText(subtotal);
    }
    return getCurrencyText(amount);
  };

  return (
    <VegaAccordion
      accordionTitle="Itemized Bill"
      expand={true}
      showExpandIcon={false}
    >
      <div slot="content">
        <VegaFlex gap="size-20" direction="col">
          <VegaCard
            padding={{
              x: "size-24",
              y: "size-16",
            }}
            variant="border"
          >
            <VegaFlex gap="size-12" direction="col">
              <VegaFlex gap="size-16" justifyContent="space-between">
                <VegaFont color="text-primary" variant="font-field-label">
                  Amount
                </VegaFont>
                <VegaFont color="text-primary" variant="font-field-value">
                  {getCurrencyText(amount)}
                </VegaFont>
              </VegaFlex>
              {chargeConvenienceFee ? (
                <VegaFlex gap="size-16" justifyContent="space-between">
                  <VegaFlex direction="col" gap="size-8">
                    <VegaFont color="text-primary" variant="font-field-label">
                      {convenienceFeeLabel}
                    </VegaFont>
                    <VegaFont
                      color="text-secondary"
                      variant="font-field-label-xs"
                    >
                      Calculated after Payment Type Selection
                    </VegaFont>
                  </VegaFlex>
                  <VegaFont color="text-primary" variant="font-field-value">
                    {getCurrencyText(convenienceFeeAmount)}
                  </VegaFont>
                </VegaFlex>
              ) : null}
              <HorizontalRule width="100%" />
              <VegaFlex gap="size-8" justifyContent="space-between">
                <VegaFont variant="font-h4" color="text-primary">
                  Total
                </VegaFont>
                <VegaFont variant="font-h4" color="text-primary">
                  {getSubtotalText()}
                </VegaFont>
              </VegaFlex>
            </VegaFlex>
          </VegaCard>
          <VegaFlex gap="size-16" justifyContent="space-between">
            <VegaButton
              id={`${buttonIdText}_CancelPay`}
              label="Cancel"
              disabled={cancelButtonDisabled}
              variant="secondary"
              onVegaClick={() => {
                setBillData([]);
                setCustomerData(null);
                setCustomerAccountData(null);
                router.push(`/${params.merchant}/transactions`);
              }}
            />
            <VegaButton
              id={`${buttonIdText}_SubmitPay`}
              disabled={payButtonDisabled}
              label={submitPaymentButtonText}
              type="submit"
              variant="primary"
            />
          </VegaFlex>
        </VegaFlex>
      </div>
    </VegaAccordion>
  );
}
