import ACHPaymentEntry from "@/components/Payment/ACHPaymentEntry";
import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { IPaymentForm } from "@/types/IPaymentForm";
import {
  VegaBox,
  VegaCheckbox,
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaInput,
} from "@globalpayments/vega-react";
import { useState } from "react";

export default function AchEntry({
  paymentData,
  onlyAllowChecking,
  firstNameRequired,
  setPaymentData,
}: {
  paymentData: IPaymentForm;
  onlyAllowChecking: boolean;
  firstNameRequired: boolean;
  setPaymentData: ObjectReducerDispatch<IPaymentForm>;
}) {
  const [notify, setNotify] = useState(paymentData.sendEmailOnACHReturn);

  return (
    <>
      <VegaFlex direction="col" gap="size-16">
        <ACHPaymentEntry
          paymentData={paymentData}
          onlyAllowChecking={onlyAllowChecking}
          paymentDataUpdater={setPaymentData}
        />
        <VegaFlex direction="row" gap="size-16">
          <VegaInput
            label="First Name"
            value={paymentData.firstName}
            required={firstNameRequired}
            onVegaChange={(e) => {
              setPaymentData({
                type: "change",
                prop: "firstName",
                value: e.detail,
              });
            }}
          />
          <VegaInput
            label="Last Name"
            value={paymentData.lastName}
            required
            onVegaChange={(e) => {
              setPaymentData({
                type: "change",
                prop: "lastName",
                value: e.detail,
              });
            }}
          />
        </VegaFlex>
        <VegaGrid column={3} gap="size-16">
          <VegaBox gridColumn="1 / span 1">
            <VegaInput
              label="Postal Code"
              required
              value={paymentData.postal}
              onVegaChange={(e) =>
                setPaymentData({
                  type: "change",
                  prop: "postal",
                  value: e.detail,
                })
              }
            />
          </VegaBox>
        </VegaGrid>
      </VegaFlex>
      <VegaFont variant="font-h6">Notification Preferences</VegaFont>
      <VegaCheckbox
        value={notify}
        onVegaChange={(e) => {
          setPaymentData({
            type: "change",
            prop: "sendEmailOnACHReturn",
            value: e.detail as boolean,
          });
          setNotify(e.detail as boolean);
        }}
      >
        Notify me with my preferred contact method if there is an error with
        this payment
      </VegaCheckbox>
      {notify ? (
        <VegaInput
          label="Email Address"
          required
          value={paymentData?.email || ""}
          onVegaChange={(e) =>
            setPaymentData({ type: "change", prop: "email", value: e.detail })
          }
        />
      ) : null}
    </>
  );
}
