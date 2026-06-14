"use client";

import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { IPaymentForm } from "@/types/IPaymentForm";
import {
  VegaBox,
  VegaFlex,
  VegaGrid,
  VegaInput,
} from "@globalpayments/vega-react";
import { ReactNode } from "react";
import CreditCardInput from "../CreditCardInput/CreditCardInput";
import ExpirationDate from "../ExpirationDate/ExpirationDate";

export default function CreditManualEntry({
  paymentData,
  merchantConfigurations,
  saveAccountCheckbox,
  securityCodeRequired,
  creditCardOnBlurHandler,
  paymentDataUpdater,
}: {
  paymentData: IPaymentForm;
  merchantConfigurations: IMerchantPaymentConfiguration;
  saveAccountCheckbox?: ReactNode;
  securityCodeRequired: boolean;
  creditCardOnBlurHandler: VoidFunction;
  paymentDataUpdater: ObjectReducerDispatch<IPaymentForm>;
}) {
  return (
    <VegaFlex direction="col" gap="size-32">
      <VegaGrid column={2} gap="size-16">
        <VegaBox gridColumn="1 / span 2">
          <VegaInput
            id="nameOnAccount"
            data-vega-form="nameOnAccount"
            label="Name on Card"
            maxLength={50}
            required={true}
            value={paymentData.nameOnAccount ?? ""}
            onVegaChange={(e) =>
              paymentDataUpdater({
                type: "change",
                prop: "nameOnAccount",
                value: e.detail,
              })
            }
          />
        </VegaBox>
        <VegaBox gridColumn="1 / span 2">
          <CreditCardInput
            id="creditCardNumber"
            data-vega-form="creditCardNumber"
            label="Credit Card Number"
            americanExpressIsAccepted={
              merchantConfigurations.americanExpressIsAccepted
            }
            discoverIsAccepted={merchantConfigurations.discoverIsAccepted}
            masterCardIsAccepted={merchantConfigurations.masterCardIsAccepted}
            visaIsAccepted={merchantConfigurations.visaIsAccepted}
            required={true}
            value={paymentData.creditCardNumber ?? ""}
            onBlur={creditCardOnBlurHandler}
            onVegaChange={(e) =>
              paymentDataUpdater({
                type: "change",
                prop: "creditCardNumber",
                value: e.detail,
              })
            }
          />
        </VegaBox>
        <ExpirationDate
          id="expirationDate"
          data-vega-form="expirationDate"
          label="Expiration Date"
          required={true}
          value={paymentData.expirationDate ?? ""}
          onVegaChange={(e) => {
            paymentDataUpdater({
              type: "change",
              prop: "expirationDate",
              value: e.detail,
            });
          }}
        />
        <VegaInput
          id="securityCode"
          data-vega-form="securityCode"
          label="Security Code"
          placeholder="000"
          maxLength={4}
          disabled={!securityCodeRequired}
          required={securityCodeRequired}
          value={paymentData.securityCode ?? ""}
          onVegaChange={(e) =>
            paymentDataUpdater({
              type: "change",
              prop: "securityCode",
              value: e.detail,
            })
          }
        />
        {saveAccountCheckbox ? (
          <VegaBox gridColumn="1 / span 2">{saveAccountCheckbox}</VegaBox>
        ) : null}
      </VegaGrid>
    </VegaFlex>
  );
}
