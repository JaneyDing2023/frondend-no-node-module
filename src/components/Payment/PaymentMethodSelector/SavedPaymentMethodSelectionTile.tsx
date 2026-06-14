import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import { usePaymentMethodIcon } from "@/hooks/usePaymentMethodIcon";
import { usePaymentMethodValidation } from "@/hooks/usePaymentMethodValidation";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { VegaSelectionTile } from "@globalpayments/vega-react";
import { useMemo } from "react";

export default function SavedPaymentMethodSelectionTile({
  value,
  accountLast4,
  paymentMethod,
  isDefault,
  merchantConfig,
  billAmount,
}: {
  value: string;
  accountLast4: string;
  paymentMethod: PaymentMethod;
  isDefault: boolean;
  merchantConfig: IMerchantPaymentConfiguration;
  billAmount: number;
}) {
  const [isPaymentMethodDisabled, disabledText] = usePaymentMethodValidation(
    paymentMethod,
    merchantConfig,
    billAmount
  );

  const paymentMethodIcon = usePaymentMethodIcon(paymentMethod);

  const selectionTileText = useMemo(() => {
    return `${FriendlyPaymentMethod({
      paymentMethod: paymentMethod,
    })} ending in ${accountLast4}`;
  }, [paymentMethod, accountLast4]);

  const savedPaymentMethodNoteText = useMemo(() => {
    if (isPaymentMethodDisabled) {
      return disabledText;
    } else {
      return isDefault ? "Default Payment Method" : "";
    }
  }, [isPaymentMethodDisabled, disabledText, isDefault]);

  return (
    <VegaSelectionTile
      id={value}
      prefixIcon={paymentMethodIcon}
      value={value}
      disabled={isPaymentMethodDisabled}
      note={savedPaymentMethodNoteText}
      title={selectionTileText}
    />
  );
}
