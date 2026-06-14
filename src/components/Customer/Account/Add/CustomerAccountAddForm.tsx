"use client";

import {
  insertAchAccount,
  insertCreditCardAccount,
} from "@/app/api/CustomerAccountActions";
import BillingAddressEntry from "@/components/BillingAddressEntry/BillingAddressEntry";
import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import ContactInformationEntry from "@/components/ContactInformationEntry/ContactInformationEntry";
import CustomerAccountAddFailed from "@/components/Customer/Account/Add/AddFailed/CustomerAccountAddFailed";
import CustomerAccountAddProcessing from "@/components/Customer/Account/Add/AddProcessing/CustomerAccountAddProcessing";
import CustomerAccountAddSuccess from "@/components/Customer/Account/Add/AddSuccess/CustomerAccountAddSuccess";
import PaymentMethodEntry from "@/components/PaymentMethodEntry/PaymentMethodEntry";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import useObjectReducer from "@/hooks/useObjectReducer";
import { CreateCustomerAccount } from "@/types/CustomerAccount";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ProgressState } from "@/types/enums/ProgressState";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";

export const customerAccountAddSteps = [
  "Payment Method",
  "Billing Address",
  "Contact Information",
  "Saving Changes",
];

export default function CustomerAccountAddForm({
  merchantConfigurations,
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  setShowCloseButton,
  onCancel,
  onDone,
  onClose,
}: {
  merchantConfigurations: IMerchantAccountConfiguration;
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  setShowCloseButton?: (value: boolean) => void;
  onCancel: VoidFunction;
  onDone: VoidFunction;
  onClose: VoidFunction;
}) {
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [errorMessage, setErrorMessage] = useState("");
  const [paymentMethodAdded, setPaymentMethodAdded] = useState<PaymentMethod>();
  const [customerAccount, updateCustomerAccount] = useObjectReducer(
    {} as CreateCustomerAccount
  );
  const params = useParams<CustomerRoute>();

  useEffect(() => {
    let showClose = true;

    switch (step) {
      case 0:
      case 1:
      case 2:
        setHeader("New Payment Method");
        setSubHeader("Add a payment method for your customer.");
        break;
      case 3:
        switch (progressState) {
          case ProgressState.Succeeded:
            setHeader(
              `${FriendlyPaymentMethod({
                paymentMethod: paymentMethodAdded || PaymentMethod.Unassigned,
              })} Added`
            );
            setSubHeader(
              'Click "Close" to return to the Customer\'s Payment Methods page, or click' +
                ' "Exit to Customers" to navigate to the Customer dashboard.'
            );
            setAllComplete();
            break;
          case ProgressState.Failed:
            setHeader("New Payment Method Failed");
            setSubHeader(
              'Click "Try Again" to try adding your payment method again. To change or edit payment ' +
                'information, click "Back." To Stop adding a payment method and go back to the previous page, click "Cancel."'
            );
            break;
          case ProgressState.InProgress:
            showClose = false;
            setSubHeader("View the status of adding your payment method.");
            break;
        }
    }

    if (setShowCloseButton) {
      setShowCloseButton(showClose);
    }
  }, [
    paymentMethodAdded,
    progressState,
    setAllComplete,
    setHeader,
    setShowCloseButton,
    setSubHeader,
    step,
  ]);

  const handlePaymentMethodSubmit = (data: Partial<CreateCustomerAccount>) => {
    updateCustomerAccount({ type: "evolve", partial: data });
    setStep(1);
  };

  const handleBillingAddressSubmit = (data: Partial<CreateCustomerAccount>) => {
    updateCustomerAccount({ type: "evolve", partial: data });
    setStep(2);
  };

  const insertCustomerAccount = async (data: CreateCustomerAccount) => {
    if (data.accountType === AccountType.Credit) {
      return await insertCreditCardAccount(params.merchant, params.id, data);
    } else {
      return await insertAchAccount(params.merchant, params.id, data);
    }
  };

  const handleSaveChanges = async (data: Partial<CreateCustomerAccount>) => {
    setErrorMessage("");
    setStep(3);
    setProgressState(ProgressState.InProgress);
    updateCustomerAccount({ type: "evolve", partial: data });

    const result = await insertCustomerAccount({
      ...customerAccount,
      ...data,
    });

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setPaymentMethodAdded(result.paymentMethod);
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(result.message || "An unknown error occurred.");
    }
  };

  const handleBackClicked = () => {
    setStep((step) => Math.max(step - 1, 0));
  };

  return (
    <>
      {step === 0 ? (
        <PaymentMethodEntry
          customerAccount={customerAccount}
          onCancel={onCancel}
          onSubmit={handlePaymentMethodSubmit}
          customerAccountUpdater={updateCustomerAccount}
          achIsAccepted={merchantConfigurations.allowAch}
          americanExpressIsAccepted={
            merchantConfigurations.americanExpressIsAccepted
          }
          discoverIsAccepted={merchantConfigurations.discoverIsAccepted}
          masterCardIsAccepted={merchantConfigurations.masterCardIsAccepted}
          visaIsAccepted={merchantConfigurations.visaIsAccepted}
          defaultPaymentOption={merchantConfigurations.defaultPaymentOption}
          onlyAllowChecking={merchantConfigurations.onlyAllowChecking}
          allowManualCardEntry={merchantConfigurations.allowManualCardEntry}
        />
      ) : null}
      {step === 1 ? (
        <BillingAddressEntry
          billingInformationDefault={customerAccount}
          merchantConfigurations={merchantConfigurations}
          header="Billing Address"
          subHeader="Add the customer's billing information below."
          onSubmit={handleBillingAddressSubmit}
          actionButtonsFragment={
            <VegaFlex justifyContent="space-between" gap="size-12">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onCancel}
              />
              <VegaFlex gap="size-12">
                <VegaButton
                  label="Back"
                  icon="fa-solid fa-chevron-left"
                  variant="secondary"
                  onVegaClick={handleBackClicked}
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
          }
        />
      ) : null}
      {step === 2 ? (
        <ContactInformationEntry
          contactDefault={customerAccount}
          merchantConfigurations={merchantConfigurations}
          header="Contact Information"
          subHeader="Add the customer's contact information below."
          onSubmit={handleSaveChanges}
          actionButtonsFragment={
            <VegaFlex justifyContent="space-between" gap="size-12">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onCancel}
              />
              <VegaFlex gap="size-12">
                <VegaButton
                  label="Back"
                  icon="fa-solid fa-chevron-left"
                  variant="secondary"
                  onVegaClick={handleBackClicked}
                />
                <VegaButton
                  label="Save Changes"
                  type="submit"
                  variant="primary"
                />
              </VegaFlex>
            </VegaFlex>
          }
        />
      ) : null}
      {step === 3 && equals(progressState, ProgressState.InProgress) ? (
        <CustomerAccountAddProcessing />
      ) : null}
      {step === 3 && equals(progressState, ProgressState.Succeeded) ? (
        <CustomerAccountAddSuccess onDone={onDone} onClose={onClose} />
      ) : null}
      {step === 3 && equals(progressState, ProgressState.Failed) ? (
        <CustomerAccountAddFailed
          onTryAgain={() => {
            handleSaveChanges(customerAccount);
          }}
          onCancel={onCancel}
          onBack={() => {
            setStep(2);
          }}
          message={
            errorMessage ||
            "An error occurred while attempting to add the payment account."
          }
        />
      ) : null}
    </>
  );
}
