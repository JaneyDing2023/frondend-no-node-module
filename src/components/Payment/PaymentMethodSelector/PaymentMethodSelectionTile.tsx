import { usePaymentOptionValidation } from "@/hooks/usePaymentOptionValidation";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { VegaSelectionTile } from "@globalpayments/vega-react";

const getSelectionTileIcon = (a: PaymentOption) => {
  switch (a) {
    case PaymentOption.ACH:
      return "far fa-university";
    case PaymentOption.Credit:
      return "far fa-credit-card";
  }
};

export default function PaymentMethodSelectionTile({
  value,
  title,
  titleText,
  paymentOption,
  isDefault,
  merchantConfig,
  billAmount,
}: {
  value: string;
  title?: string;
  titleText?: string;
  paymentOption: PaymentOption;
  isDefault: boolean;
  merchantConfig: IMerchantPaymentConfiguration;
  billAmount: number;
}) {
  const [isPaymentMethodDisabled, disabledText] = usePaymentOptionValidation(
    paymentOption,
    merchantConfig,
    billAmount
  );

  const getSavedPaymentMethodNoteText = () => {
    if (isPaymentMethodDisabled) {
      return disabledText;
    } else {
      return isDefault ? "Default Payment Method" : "";
    }
  };

  return (
    <VegaSelectionTile
      id={value}
      prefixIcon={getSelectionTileIcon(paymentOption)}
      value={value}
      disabled={isPaymentMethodDisabled}
      note={getSavedPaymentMethodNoteText()}
      title={title}
      titleText={titleText}
    />
  );
}
