"use client";

import { deleteBill } from "@/app/api/BillActions";
import DeleteCircleTrash from "@/components/images/DeleteCircleTrash";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { BillRoute } from "@/types/routes/BillRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";

export const deleteBillSteps = ["Delete Bill", "Saving Changes"];

export default function DeleteBillContent({
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
  onDone,
  setShowCloseButton,
}: {
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
  onDone: VoidFunction;
  setShowCloseButton?: (value: boolean) => void;
}) {
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [errorMessage, setErrorMessage] = useState("");
  const { push } = useRouter();
  const params = useParams<BillRoute>();

  useEffect(() => {
    let showClose = true;

    switch (step) {
      case 0:
        setHeader("Delete Bill");
        setSubHeader("Select to delete your bill or cancel.");
        setErrorMessage("");
        break;
      case 1:
        switch (progressState) {
          case ProgressState.InProgress:
            showClose = false;
            setHeader("Delete Bill");
            setSubHeader("View the status of of deleting your bill.");
            break;
          case ProgressState.Failed:
            setHeader("Delete Bill Failed");
            setSubHeader(
              'Click "Try Again" to try deleting your bill again. To stop deleting a bill and go back to the previous page, click "Cancel."'
            );
            break;
          case ProgressState.Succeeded:
            setHeader("Bill Deleted");
            setSubHeader(
              'Click "Close" to return to the Manage Bills page, or click "Exit to Management" to navigate to the management dashboard.'
            );
            break;
        }
    }

    if (setShowCloseButton) {
      setShowCloseButton(showClose);
    }
  }, [step, progressState, setHeader, setSubHeader, setShowCloseButton]);

  const handleDelete = async () => {
    handleStepForward();
    setProgressState(ProgressState.InProgress);

    const response = await deleteBill(params.merchant, params.id);

    if (response.isSuccessful) {
      setAllComplete();
      setProgressState(ProgressState.Succeeded);
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(response.message || "Unknown error Occured.");
    }
  };

  const handleStepBack = () => {
    setStep((step) => Math.max(step - 1, 0));
  };

  const handleStepForward = () => {
    setStep((step) => Math.min(step + 1, deleteBillSteps.length - 1));
  };

  return (
    <>
      {step === 0 ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Are you sure you want to delete this bill?"
            subTitle="This action cannot be undone."
            icon={<DeleteCircleTrash altText="Delete Bill." />}
          />
          <VegaFlex gap="size-8" justifyContent="end">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={onCancel}
            />
            <VegaButton
              label="Delete Bill"
              danger={true}
              onVegaClick={handleDelete}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {step === 1 ? (
        <>
          {equals(progressState, ProgressState.InProgress) ? (
            <VegaFlex direction="col" gap="size-20">
              <ModalCard
                title="Deleting Bill..."
                subTitle="Please stay on this screen while your bill is being deleted."
                icon={<VegaLoadingIndicator size="large" />}
              />
            </VegaFlex>
          ) : null}
          {equals(progressState, ProgressState.Succeeded) ? (
            <VegaFlex direction="col" gap="size-20">
              <ModalCard
                title="Successful!"
                subTitle="Your bill has been deleted."
                icon={
                  <SuccessCircleCheck altText="Bill Deleted Successfully." />
                }
              />
              <VegaFlex direction="row" justifyContent="end" gap="size-12">
                <VegaButton
                  label="Exit to Management"
                  variant="secondary"
                  icon="fa-solid fa-share"
                  onVegaClick={() => push(`/${params.merchant}/management`)}
                />
                <VegaButton label="Close" onVegaClick={onDone} />
              </VegaFlex>
            </VegaFlex>
          ) : null}
          {equals(progressState, ProgressState.Failed) ? (
            <VegaFlex direction="col" gap="size-20">
              <ModalCard
                title="Oops! We ran into a snag!"
                subTitle={errorMessage}
                icon={<FailedCircleX altText={""} />}
              />
              <VegaFlex direction="row" justifyContent="space-between">
                <VegaButton
                  label="Cancel"
                  variant="secondary"
                  onVegaClick={onCancel}
                />
                <VegaFlex direction="row" justifyContent="end" gap="size-12">
                  <VegaButton
                    label="Back"
                    variant="secondary"
                    icon="fa-solid fa-chevron-left"
                    onVegaClick={handleStepBack}
                  />
                  <VegaButton
                    label="Try Again"
                    variant="primary"
                    icon="fa-solid fa-rotate-right"
                    onVegaClick={handleDelete}
                  />
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
          ) : null}
        </>
      ) : null}
    </>
  );
}
