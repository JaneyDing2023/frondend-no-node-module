"use client";

import PageCard from "@/components/Page/PageCard";
import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { usePaymentOptions } from "@/hooks/usePaymentOptions";
import { CreateCustomerAccount } from "@/types/CustomerAccount";
import { PaymentMethodOptions } from "@/types/PaymentMethodOptions";
import { AccountType } from "@/types/enums/AccountType";
import {
  SelectSourceItem,
  SelectType,
  SelectValueType,
  VegaFormCustomEvent,
  VegaInputSelectCustomEvent,
} from "@globalpayments/vega";
import {
  VegaButton,
  VegaFlex,
  VegaForm,
  VegaInputSelect,
} from "@globalpayments/vega-react";
import { head, includes } from "ramda";
import { useRef, useState } from "react";
import AchEntryForm from "../AchEntryForm/AchEntryForm";
import CreditCardEntryForm from "../CreditCardEntryForm/CreditCardEntryForm";
import {
  IAchAccount,
  ICreditCardAccount,
} from "../Customer/Account/Add/CustomerAccount.types";

const getDefaultPaymentOption = (
  paymentOptions: SelectSourceItem[],
  defaultPaymentOption: string
) => {
  const paymentOptionValues = paymentOptions.map(
    (option) => option.id
  ) as PaymentMethodOptions[];
  if (includes(defaultPaymentOption, paymentOptionValues)) {
    return defaultPaymentOption;
  } else {
    return head(paymentOptions)?.id;
  }
};

export default function PaymentMethodEntry({
  achIsAccepted,
  americanExpressIsAccepted,
  discoverIsAccepted,
  masterCardIsAccepted,
  visaIsAccepted,
  customerAccount,
  defaultPaymentOption,
  onlyAllowChecking,
  allowManualCardEntry,
  onCancel,
  onSubmit,
  customerAccountUpdater,
}: {
  achIsAccepted: boolean;
  americanExpressIsAccepted: boolean;
  discoverIsAccepted: boolean;
  masterCardIsAccepted: boolean;
  visaIsAccepted: boolean;
  customerAccount: CreateCustomerAccount;
  defaultPaymentOption: PaymentMethodOptions;
  onlyAllowChecking: boolean;
  allowManualCardEntry: boolean;
  onCancel: VoidFunction;
  onSubmit: (data: Partial<CreateCustomerAccount>) => void;
  customerAccountUpdater: ObjectReducerDispatch<CreateCustomerAccount>;
}) {
  const paymentOptions = usePaymentOptions(
    achIsAccepted,
    (americanExpressIsAccepted ||
      discoverIsAccepted ||
      masterCardIsAccepted ||
      visaIsAccepted) &&
      allowManualCardEntry
  );

  const [selectedPaymentOption, setSelectedPaymentOption] = useState(
    () =>
      customerAccount.paymentMethodOption ||
      getDefaultPaymentOption(paymentOptions, defaultPaymentOption)
  );

  const paymentMethodEntryForm = useRef<HTMLVegaFormElement>(null);

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();

    if (selectedPaymentOption === "Credit") {
      const detail = e.detail as ICreditCardAccount;

      onSubmit({
        cardNumber: detail.cardNumber,
        expirationDate: detail.expirationDate,
        isDefault: detail.isDefault,
        nameOnAccount: detail.nameOnAccount,
        accountType: AccountType.Credit,
      });
    } else if (selectedPaymentOption === "ACH") {
      const detail = e.detail as IAchAccount;

      onSubmit({
        isDefault: detail.isDefault,
        nameOnAccount: detail.nameOnAccount,
        routingNumber: detail.routingNumber,
        accountNumber: detail.accountNumber,
        accountType: detail.accountType,
        achStandardEntryClass: detail.achStandardEntryClass,
      });
    }
  };

  return (
    <VegaForm
      ref={paymentMethodEntryForm}
      data-vega-form="paymentMethodEntryForm"
      disableBlurValidation={true}
      onVegaFormSubmit={handleSubmit}
    >
      <VegaFlex direction="col" gap="size-20">
        <PageCard
          variant="border"
          header="Payment Method Information"
          headerVariant="font-h5"
          subHeader="Enter the customer's new payment method information below."
        >
          <VegaFlex gap="size-24" direction="col">
            <VegaInputSelect
              label="Payment Type"
              required={true}
              source={paymentOptions}
              value={selectedPaymentOption}
              onVegaChange={(
                e: VegaInputSelectCustomEvent<SelectValueType<SelectType>>
              ) => {
                const paymentOption = e.detail as PaymentMethodOptions;

                setSelectedPaymentOption(paymentOption);
                customerAccountUpdater({
                  type: "reset",
                  partial: {
                    ...customerAccount,
                    isDefault: false,
                    paymentMethodOption: paymentOption,
                  },
                });
                paymentMethodEntryForm.current?.reset({});
              }}
              vegaDropdownProps={{
                searchable: false,
              }}
            ></VegaInputSelect>
            {selectedPaymentOption === "Credit" ? (
              <CreditCardEntryForm
                cardNumber={customerAccount.cardNumber}
                expirationDate={customerAccount.expirationDate}
                isDefault={customerAccount.isDefault}
                nameOnAccount={customerAccount.nameOnAccount}
                americanExpressIsAccepted={americanExpressIsAccepted}
                discoverIsAccepted={discoverIsAccepted}
                masterCardIsAccepted={masterCardIsAccepted}
                visaIsAccepted={visaIsAccepted}
              />
            ) : null}
            {selectedPaymentOption === "ACH" ? (
              <AchEntryForm
                nameOnAccount={customerAccount.nameOnAccount}
                accountNumber={customerAccount.accountNumber}
                accountType={customerAccount.accountType}
                routingNumber={customerAccount.routingNumber}
                isDefault={customerAccount.isDefault}
                onlyAllowChecking={onlyAllowChecking}
                achStandardEntryClass={customerAccount.achStandardEntryClass}
                customerAccountUpdater={customerAccountUpdater}
              />
            ) : null}
          </VegaFlex>
        </PageCard>
        <VegaFlex justifyContent="end" gap="size-12">
          <VegaButton
            label="Cancel"
            variant="secondary"
            onVegaClick={onCancel}
          />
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
