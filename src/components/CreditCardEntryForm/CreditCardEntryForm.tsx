"use client";

import ExpirationDate from "@/components/ExpirationDate/ExpirationDate";
import { VegaCheckbox, VegaFlex, VegaInput } from "@globalpayments/vega-react";
import CreditCardInput from "../CreditCardInput/CreditCardInput";
import styles from "./CreditCardEntryForm.module.scss";

export default function CreditCardEntryForm({
  cardNumber,
  expirationDate,
  isDefault,
  nameOnAccount,
  americanExpressIsAccepted,
  discoverIsAccepted,
  masterCardIsAccepted,
  visaIsAccepted,
}: {
  cardNumber: string;
  expirationDate: string;
  isDefault: boolean;
  nameOnAccount: string;
  americanExpressIsAccepted: boolean;
  discoverIsAccepted: boolean;
  masterCardIsAccepted: boolean;
  visaIsAccepted: boolean;
}) {
  return (
    <VegaFlex gap="size-24" direction="col">
      <VegaInput
        data-vega-form="nameOnAccount"
        id="nameOnAccount"
        label="Name on Card"
        value={nameOnAccount || ""}
        required={true}
      />
      <CreditCardInput
        id="cardNumber"
        data-vega-form="cardNumber"
        label="Credit Card Number"
        value={cardNumber || ""}
        required={true}
        hideCardNumberOnBlur={true}
        americanExpressIsAccepted={americanExpressIsAccepted}
        discoverIsAccepted={discoverIsAccepted}
        masterCardIsAccepted={masterCardIsAccepted}
        visaIsAccepted={visaIsAccepted}
      />
      <VegaFlex>
        <div className={styles.short}>
          <ExpirationDate
            id="expirationDate"
            data-vega-form="expirationDate"
            label="Expiration Date"
            value={expirationDate || ""}
            required={true}
          />
        </div>
      </VegaFlex>
      <VegaCheckbox
        data-vega-form="isDefault"
        id="isDefault"
        checked={isDefault}
      >
        Make primary payment method
      </VegaCheckbox>
    </VegaFlex>
  );
}
