"use client";

import { insertCustomer } from "@/app/api/CustomerActions";
import CustomerEntryForm from "@/components/Customer/CustomerEntryForm";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useRouter } from "@/i18n/navigation";
import { ICustomer } from "@/types/ICustomer";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButton, VegaFlex, VegaForm } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useRef, useState } from "react";
import { v4 } from "uuid";
import CustomerAddError from "./CustomerAddError";
import CustomerAddProgress from "./CustomerAddProgress";
import CustomerAddSuccess from "./CustomerAddSuccess";

export const addCustomerSteps = ["Customer Information", "Saving Changes"];

export default function CustomerAddContent({
  merchantConfigurations,
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
  onDone,
}: {
  merchantConfigurations: IMerchantRequiredPayorFieldConfiguration;
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
  onDone: VoidFunction;
}) {
  const [customer, setCustomer] = useObjectReducer<ICustomer>({} as ICustomer);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [customerId, setCustomerId] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const customerFormRef = useRef<HTMLVegaFormElement>(null);
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  useEffect(() => {
    switch (step) {
      case 0:
        setHeader("New Customer");
        setSubHeader("Enter fields to add a new customer.");
        setErrorMessage("");
        break;
      case 1:
        switch (progressState) {
          case ProgressState.InProgress:
            setHeader("New Customer");
            setSubHeader("View the status of adding your customer.");
            break;
          case ProgressState.Failed:
            setHeader("New Customer Failed");
            setSubHeader(
              'Click "Try Again" to try saving your changes again. To change or edit the customer information, click "Back". To stop adding a customer and go back to the previous page, click "Cancel".'
            );
            break;
          case ProgressState.Succeeded:
            setHeader("New Customer Added");
            setSubHeader(
              `Click "View Details" to view your new customer's information, or click "Exit to Customers" to navigate to the Customer dashboard.`
            );
            break;
        }
    }
  }, [step, progressState, setHeader, setSubHeader]);

  const handleSubmit = async (customer: ICustomer) => {
    setStep(1);
    setProgressState(ProgressState.InProgress);

    const result = await insertCustomer(
      {
        ...customer,
        merchantCustomerId: v4(),
      },
      params.merchant
    );

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setAllComplete();
      setCustomerId(result.customerId ?? 0);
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
          ref={customerFormRef}
          data-vega-form="customerform"
          disableBlurValidation={true}
          onVegaFormSubmit={(e) => {
            e.preventDefault();

            handleSubmit(e.detail as ICustomer);
          }}
        >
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
                icon="far fa-plus"
                label="Add Customer"
                type="submit"
                variant="primary"
              />
            </VegaFlex>
          </VegaFlex>
        </VegaForm>
      ) : null}
      {step === 1 && equals(progressState, ProgressState.InProgress) ? (
        <CustomerAddProgress />
      ) : null}
      {step === 1 && equals(progressState, ProgressState.Succeeded) ? (
        <CustomerAddSuccess
          onViewDetails={() => {
            push(`/${params.merchant}/customers/${customerId}/details`);
          }}
          onDone={onDone}
        />
      ) : null}
      {step === 1 && equals(progressState, ProgressState.Failed) ? (
        <CustomerAddError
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
