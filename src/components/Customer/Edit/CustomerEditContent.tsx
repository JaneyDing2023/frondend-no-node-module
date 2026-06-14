"use client";

import { updateCustomer } from "@/app/api/CustomerActions";
import CustomerEntryForm from "@/components/Customer/CustomerEntryForm";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import useObjectReducer from "@/hooks/useObjectReducer";
import { ICustomer } from "@/types/ICustomer";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { ProgressState } from "@/types/enums/ProgressState";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import {
  VegaBox,
  VegaButton,
  VegaFlex,
  VegaForm,
  VegaInput,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";
import CustomerEditError from "./CustomerEditError";
import CustomerEditProgress from "./CustomerEditProgress";
import CustomerEditSuccess from "./CustomerEditSuccess";

export const editCustomerSteps = ["Customer Information", "Saving Changes"];

export default function CustomerEditContent({
  defaultCustomer,
  merchantConfigurations,
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
  onDone,
}: {
  defaultCustomer?: ICustomer;
  merchantConfigurations: IMerchantRequiredPayorFieldConfiguration;
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
  onDone: VoidFunction;
}) {
  const [customer, setCustomer] = useObjectReducer<ICustomer>(
    defaultCustomer ?? ({} as ICustomer)
  );
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [errorMessage, setErrorMessage] = useState("");
  const params = useParams<CustomerRoute>();

  useEffect(() => {
    switch (step) {
      case 0:
        setHeader("Edit Customer");
        setSubHeader("Edit the customer's summary below.");
        setErrorMessage("");
        break;
      case 1:
        switch (progressState) {
          case ProgressState.InProgress:
            setHeader("Edit Customer");
            setSubHeader("View the status of editing your customer.");
            break;
          case ProgressState.Failed:
            setHeader("Edit Customer Failed");
            setSubHeader(
              'Click "Try Again" to try updating the customer again. To change the customer information, click "Back". To stop editing a customer and go back to the Customers Dashboard, click "Cancel".'
            );
            break;
          case ProgressState.Succeeded:
            setHeader("Edited Customer");
            setSubHeader(
              `Click "Close" to return to the customer's summary page, or click "Exit to Customers" to navigate to the Customers Dashboard.`
            );
            break;
        }
    }
  }, [step, progressState, setHeader, setSubHeader]);

  const handleSubmit = async (customer: ICustomer) => {
    setStep(1);
    setProgressState(ProgressState.InProgress);

    const result = await updateCustomer(customer, params.merchant);

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setAllComplete();
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(
        result.message ??
          "An error occurred while attempting to save the customer."
      );
    }
  };

  return (
    <>
      {step === 0 ? (
        <VegaForm
          data-vega-form="customerform"
          disableBlurValidation={true}
          onVegaFormSubmit={(e) => {
            e.preventDefault();

            handleSubmit(e.detail as ICustomer);
          }}
        >
          <VegaBox display="none">
            <VegaInput
              id="customerId"
              type="number"
              data-vega-form="customerId"
              value={customer?.customerId?.toString() || "0"}
            />
          </VegaBox>
          <VegaBox display="none">
            <VegaInput
              id="merchantCustomerId"
              data-vega-form="merchantCustomerId"
              value={customer?.merchantCustomerId}
            />
          </VegaBox>
          <VegaFlex direction="col" gap="size-20">
            <CustomerEntryForm
              customer={customer}
              merchantConfigurations={merchantConfigurations}
              customerUpdater={setCustomer}
            />
            <VegaFlex justifyContent="end" gap="size-12">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onCancel}
              />
              <VegaButton
                label="Save Changes"
                type="submit"
                variant="primary"
              />
            </VegaFlex>
          </VegaFlex>
        </VegaForm>
      ) : null}
      {step === 1 && equals(progressState, ProgressState.InProgress) ? (
        <CustomerEditProgress />
      ) : null}
      {step === 1 && equals(progressState, ProgressState.Succeeded) ? (
        <CustomerEditSuccess onDone={onDone} onClose={onCancel} />
      ) : null}
      {step === 1 && equals(progressState, ProgressState.Failed) ? (
        <CustomerEditError
          message={errorMessage}
          onBack={() => {
            setStep(0);
          }}
          onCancel={onCancel}
          onTryAgain={() => {
            setProgressState(ProgressState.InProgress);
            handleSubmit(customer);
          }}
        />
      ) : null}
    </>
  );
}
