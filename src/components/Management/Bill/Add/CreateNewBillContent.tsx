"use client";

import { insertBill } from "@/app/api/BillActions";
import { SetStepDispatcher } from "@/components/ProgressTracker/ProgressTracker.types";
import { IMerchantBill } from "@/types/Bill.types";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { ProgressState } from "@/types/enums/ProgressState";
import { ICustomer } from "@/types/ICustomer";
import { VegaButton, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { startTransition, useActionState, useState } from "react";
import { MerchantRoute } from "../../../../types/routes/MerchantRoute";
import CustomerSelectionEntry from "../../../CustomerSelectionEntry/CustomerSelectionEntry";
import { BillActionPayload, IMutateBill } from "../MutateBill.types";
import CreateBillEntry from "./CreateBillEntry";
import CreateNewBillProcessingModal from "./CreateNewBillProcessingModal";

export const addBillSteps = ["Bill Setup", "Customer Information"];

async function createBillAction(
  model: IMutateBill,
  actionPayload: BillActionPayload<"change" | "commit">
): Promise<IMutateBill> {
  switch (actionPayload.type) {
    case "change":
      return { ...model, bill: { ...model.bill, ...actionPayload.value } };
    case "commit":
      const response = await insertBill(actionPayload.merchant, model.bill);

      if (!response.isSuccessful) {
        return {
          ...model,
          progressState: ProgressState.Failed,
          billError: response.billErrorMessage,
          customerError: response.customerErrorMessage,
        };
      } else {
        return {
          ...model,
          progressState: ProgressState.Succeeded,
          bill: {
            ...model.bill,
            customer: model.bill.customer
              ? {
                  ...model.bill.customer,
                  customerId: response.customerId,
                }
              : null,
          } as IMerchantBill,
        };
      }
  }
}

export default function CreateNewBillContent({
  merchantConfigurations,
  step,
  setStep,
  setAllComplete,
}: {
  merchantConfigurations: IMerchantRequiredPayorFieldConfiguration;
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const [formData, dispatchAction, isPending] = useActionState(
    createBillAction,
    {
      bill: {},
      progressState: ProgressState.NotStarted,
    } as IMutateBill
  );

  const [customerEntryRadioValue, setCustomerEntryRadioValue] =
    useState("existing");
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const params = useParams<MerchantRoute>();

  const handleStepForward = () => {
    setStep((step) => Math.min(step + 1, addBillSteps.length - 1));
  };

  const onSubmit = async (customer?: ICustomer | null) => {
    setIsProgressModalOpen(true);
    setAllComplete();
    if (customer) {
      dispatchAction({
        type: "change",
        merchant: params.merchant,
        value: { ...formData.bill, customer },
      });
    }

    startTransition(() => {
      dispatchAction({
        type: "commit",
        merchant: params.merchant,
      });
    });
  };

  const handleBillEntryOnNext = () => {
    if (formData.billError && formData.bill.customer?.customerId) {
      setStep(1);
      onSubmit();
    } else {
      handleStepForward();
    }
  };

  const getSaveErrorType = () => {
    if (formData.billError) return "bill";
    if (formData.customerError) return "customer";
    return undefined;
  };

  return (
    <>
      {step === 0 ? (
        <CreateBillEntry
          savedBill={formData.bill}
          saveBill={(value: IMerchantBill) =>
            dispatchAction({ type: "change", merchant: params.merchant, value })
          }
          onNext={handleBillEntryOnNext}
          setIsLoading={setIsLoading}
          footer={
            <VegaFlex direction="row" gap="size-12" justifyContent="end">
              {isLoading ? (
                <>
                  <VegaSkeleton
                    animated={true}
                    type="ellipse"
                    height="40px"
                    width="107px"
                  />
                  <VegaSkeleton
                    animated={true}
                    type="ellipse"
                    height="40px"
                    width="103px"
                  />
                </>
              ) : (
                <VegaButton
                  variant="primary"
                  label={
                    formData.billError && formData.bill.customer?.customerId
                      ? "Add Bill"
                      : "Next"
                  }
                  icon={
                    formData.billError && formData.bill.customer?.customerId
                      ? undefined
                      : "fa-regular fa-chevron-right"
                  }
                  iconAlign={
                    formData.billError && formData.bill.customer?.customerId
                      ? undefined
                      : "right"
                  }
                  type="submit"
                ></VegaButton>
              )}
            </VegaFlex>
          }
        />
      ) : null}
      {step === 1 ? (
        <CustomerSelectionEntry
          currentRadioValue={customerEntryRadioValue}
          savedCustomer={formData.bill.customer}
          merchantConfigurations={merchantConfigurations}
          onSubmit={(customer, radioValue) => {
            setCustomerEntryRadioValue(radioValue);
            onSubmit(customer);
          }}
          footer={
            <VegaFlex direction="row" gap="size-12" justifyContent="end">
              {isLoading ? (
                <>
                  <VegaSkeleton
                    animated={true}
                    type="ellipse"
                    height="40px"
                    width="107px"
                  />
                  <VegaFlex gap="size-12">
                    <VegaSkeleton
                      animated={true}
                      type="ellipse"
                      height="40px"
                      width="107px"
                    />
                    <VegaSkeleton
                      animated={true}
                      type="ellipse"
                      height="40px"
                      width="103px"
                    />
                  </VegaFlex>
                </>
              ) : (
                <>
                  <VegaButton
                    label="Back"
                    icon="fa-solid fa-chevron-left"
                    variant="secondary"
                    onVegaClick={() => setStep(0)}
                  />
                  <VegaButton
                    label="Add Bill"
                    iconAlign="right"
                    variant="primary"
                    type="submit"
                  />
                </>
              )}
            </VegaFlex>
          }
        />
      ) : null}
      {isProgressModalOpen ? (
        <CreateNewBillProcessingModal
          open={isProgressModalOpen}
          progressState={
            isPending ? ProgressState.InProgress : formData.progressState
          }
          errorHeader={`Error ${equals(getSaveErrorType(), "customer") ? "Saving Customer Profile" : "Adding Bill"}`}
          errorText={
            formData.customerError ||
            formData.billError ||
            "There was an error saving the bill changes."
          }
          onTryAgain={() => onSubmit()}
          close={() => {
            setStep(formData.billError ? 0 : 1);
            setIsProgressModalOpen(false);
          }}
        />
      ) : null}
    </>
  );
}
