"use client";

import { deleteCustomer } from "@/app/api/CustomerActions";
import ModalCard from "@/components/ModalCard/ModalCard";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import DeleteCircleTrash from "@/components/images/DeleteCircleTrash";
import { ICustomer } from "@/types/ICustomer";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";
import CustomerDeleteError from "./CustomerDeleteError";
import CustomerDeleteProgress from "./CustomerDeleteProgress";
import CustomerDeleteSuccess from "./CustomerDeleteSuccess";

export const deleteCustomerSteps = ["Delete Customer", "Saving Changes"];

export default function CustomerDeleteContent({
  customer,
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
  onDone,
}: {
  customer: ICustomer;
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
  onDone: VoidFunction;
}) {
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [errorMessage, setErrorMessage] = useState("");
  const params = useParams<MerchantRoute>();

  useEffect(() => {
    switch (step) {
      case 0:
        setHeader("Delete Customer");
        setSubHeader("Select to delete your customer or cancel.");
        setErrorMessage("");
        break;
      case 1:
        switch (progressState) {
          case ProgressState.InProgress:
            setHeader("Delete Customer");
            setSubHeader("View the status of deleting your customer.");
            break;
          case ProgressState.Failed:
            setHeader("Delete Customer Failed");
            setSubHeader(
              'Click "Try Again" to try saving your changes again. To stop deleting a customer and go back to the previous page, click "Cancel".'
            );
            break;
          case ProgressState.Succeeded:
            setHeader(
              `${customer.firstName || ""} ${customer.lastName || ""} Deleted`
            );
            setSubHeader(
              `Click "Exit to Customers" to navigate to the Customers Dashboard.`
            );
            break;
        }
    }
  }, [
    customer.firstName,
    customer.lastName,
    progressState,
    setHeader,
    setSubHeader,
    step,
  ]);

  const handleDelete = async () => {
    setStep(1);
    setProgressState(ProgressState.InProgress);

    const result = await deleteCustomer(customer.customerId, params.merchant);

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setAllComplete();
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(
        result.message ??
          "An error occurred while attempting to delete the customer."
      );
    }
  };

  return (
    <>
      {step === 0 ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title={`Are you sure you want to delete ${
              customer.firstName || ""
            } ${customer.lastName || ""}'s profile?`}
            subTitle="This action cannot be undone."
            icon={<DeleteCircleTrash altText="Delete customer" />}
          />
          <VegaFlex gap="size-8" justifyContent="end">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={onCancel}
            />
            <VegaButton
              label="Delete Customer"
              danger={true}
              onVegaClick={handleDelete}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {step === 1 && equals(progressState, ProgressState.InProgress) ? (
        <CustomerDeleteProgress />
      ) : null}
      {step === 1 && equals(progressState, ProgressState.Succeeded) ? (
        <CustomerDeleteSuccess onDone={onDone} />
      ) : null}
      {step === 1 && equals(progressState, ProgressState.Failed) ? (
        <CustomerDeleteError
          message={errorMessage}
          onBack={() => {
            setStep(0);
          }}
          onCancel={onCancel}
          onTryAgain={() => {
            setProgressState(ProgressState.InProgress);
            handleDelete();
          }}
        />
      ) : null}
    </>
  );
}
