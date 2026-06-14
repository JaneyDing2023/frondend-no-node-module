import CreditCardInput from "@/components/CreditCardInput/CreditCardInput";
import ExpirationDate from "@/components/ExpirationDate/ExpirationDate";
import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { IPaymentForm } from "@/types/IPaymentForm";
import {
  VegaBox,
  VegaFlex,
  VegaGrid,
  VegaInput,
} from "@globalpayments/vega-react";

export default function CreditCardEntry({
  americanExpressIsAccepted,
  discoverIsAccepted,
  masterCardIsAccepted,
  visaIsAccepted,
  paymentData,
  creditCardOnBlurHandler,
  paymentDataUpdater,
}: {
  americanExpressIsAccepted: boolean;
  discoverIsAccepted: boolean;
  masterCardIsAccepted: boolean;
  visaIsAccepted: boolean;
  paymentData: IPaymentForm;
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
            value={paymentData?.nameOnAccount ?? ""}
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
          <VegaFlex direction="row" gap="size-16">
            <CreditCardInput
              id="creditCardNumber"
              data-vega-form="creditCardNumber"
              label="Credit Card Number"
              americanExpressIsAccepted={americanExpressIsAccepted}
              discoverIsAccepted={discoverIsAccepted}
              masterCardIsAccepted={masterCardIsAccepted}
              visaIsAccepted={visaIsAccepted}
              required={true}
              value={paymentData?.creditCardNumber ?? ""}
              onBlur={creditCardOnBlurHandler}
              onVegaChange={(e) =>
                paymentDataUpdater({
                  type: "change",
                  prop: "creditCardNumber",
                  value: e.detail,
                })
              }
            />
            <ExpirationDate
              id="expirationDate"
              data-vega-form="expirationDate"
              label="Expiration Date"
              required={true}
              value={paymentData?.expirationDate ?? ""}
              onVegaChange={(e) => {
                paymentDataUpdater({
                  type: "change",
                  prop: "expirationDate",
                  value: e.detail,
                });
              }}
            />
          </VegaFlex>
        </VegaBox>
        <VegaBox gridColumn="1 / span 2">
          <VegaGrid column={3} gap="size-16">
            <VegaBox gridColumn="1 / span 2">
              <VegaInput
                id="addressInput"
                data-vega-form="address"
                value={paymentData.address ?? ""}
                label="Address"
                required={true}
                onVegaChange={(e) => {
                  paymentDataUpdater({
                    type: "change",
                    prop: "address",
                    value: e.detail,
                  });
                }}
              />
            </VegaBox>
            <VegaBox gridColumn="3 / span 1">
              <VegaInput
                id="postalCodeInput"
                data-vega-form="postalCode"
                value={paymentData.postal ?? ""}
                label="Postal Code"
                required={true}
                onVegaChange={(e) => {
                  paymentDataUpdater({
                    type: "change",
                    prop: "postal",
                    value: e.detail,
                  });
                }}
              />
            </VegaBox>
          </VegaGrid>
        </VegaBox>
      </VegaGrid>
    </VegaFlex>
  );
}
