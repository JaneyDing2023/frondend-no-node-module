"use client";

import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import {
  VegaButton,
  VegaCard,
  VegaCheckbox,
  VegaChip,
  VegaFlex,
  VegaFont,
  VegaForm,
} from "@globalpayments/vega-react";
import { equals, not } from "ramda";
import { useRef } from "react";
import CardBrandLogo from "../CardBrandLogo/CardBrandLogo";
import FriendlyPaymentMethod from "../Common/FriendlyPaymentMethod";
import ExpirationDate from "../ExpirationDate/ExpirationDate";
import PageCard from "../Page/PageCard";
import {
  IPaymentMethodCardEditForm,
  IPaymentMethodEditForm,
} from "./PaymentMethodEdit.types";

export default function PaymentMethodEdit({
  customerAccount,
  onBack,
  onSubmit,
}: {
  customerAccount: ICustomerAccount;
  onBack: VoidFunction;
  onSubmit: (data: Partial<ICustomerAccount>) => void;
}) {
  const paymentMethodEditForm = useRef<HTMLVegaFormElement>(null);

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();

    if (not(equals(PaymentMethod.ACH, customerAccount.paymentMethod))) {
      const detail = e.detail as IPaymentMethodCardEditForm;

      onSubmit({
        expirationDate: detail.expirationDate,
        isDefault: detail.isDefault,
      });
    } else {
      const detail = e.detail as IPaymentMethodEditForm;

      onSubmit({
        isDefault: detail.isDefault,
      });
    }
  };

  return (
    <VegaForm
      ref={paymentMethodEditForm}
      data-vega-form="paymentMethodEditForm"
      onVegaFormSubmit={handleSubmit}
    >
      <VegaFlex direction="col" gap="size-20">
        <PageCard
          variant="border"
          header="Payment Method Information"
          headerVariant="font-h5"
          subHeader={`Edit the customer's ${FriendlyPaymentMethod({
            paymentMethod: customerAccount.paymentMethod,
          })} payment method information below.`}
        >
          <VegaCard
            variant="border"
            padding={{
              top: "size-16",
              bottom: "size-16",
              left: "size-20",
              right: "size-20",
            }}
          >
            <VegaFlex gap="size-16" alignItems="center">
              <CardBrandLogo paymentMethod={customerAccount.paymentMethod} />
              <VegaFlex direction="col">
                <VegaFont variant="font-field-label" color="text-primary">
                  <VegaFont variant="font-field-label-em">
                    <FriendlyPaymentMethod
                      paymentMethod={customerAccount.paymentMethod}
                    />
                  </VegaFont>
                  {` ending in ${customerAccount.accountNumber.substring(
                    customerAccount.accountNumber.length - 4
                  )}`}
                </VegaFont>
                {customerAccount.isDefault === true ? (
                  <VegaChip text="Primary Payment Method" size="small" />
                ) : null}
              </VegaFlex>
            </VegaFlex>
          </VegaCard>
          {not(equals(PaymentMethod.ACH, customerAccount.paymentMethod)) ? (
            <ExpirationDate
              id="expirationDate"
              data-vega-form="expirationDate"
              label="Expiration Date"
              required={true}
              value={customerAccount.expirationDate}
            />
          ) : null}
          <VegaCheckbox
            data-vega-form="isDefault"
            id="isDefault"
            checked={customerAccount.isDefault}
          >
            Make primary payment method
          </VegaCheckbox>
        </PageCard>
        <VegaFlex justifyContent="end" gap="size-12">
          <VegaButton label="Cancel" variant="secondary" onVegaClick={onBack} />
          <VegaButton
            label="Next"
            icon="fa-solid fa-chevron-right"
            iconAlign="right"
            type="submit"
            variant="primary"
          />
        </VegaFlex>
      </VegaFlex>
    </VegaForm>
  );
}
