"use client";

import { insertUser } from "@/app/api/UserActions";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import useObjectReducer from "@/hooks/useObjectReducer";
import { ProgressState } from "@/types/enums/ProgressState";
import { UserCreateEdit } from "@/types/User.types";
import { VegaButton, VegaFlex, VegaForm } from "@globalpayments/vega-react";
import { equals } from "ramda";
import { useEffect, useRef, useState } from "react";
import MerchantsClaimsSelection from "../MerchantsClaimsSelection/MerchantsClaimsSelection";
import UserAddError from "./UserAddError";
import UserAddProgress from "./UserAddProgress";
import UserAddSuccess from "./UserAddSuccess";
import UserEntryForm from "./UserEntryForm";

export const addUserSteps = ["User Information", "Claims", "Saving Changes"];

export default function UserAddContent({
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
  onClose,
  userGroupId,
  setShowCloseButton,
}: {
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
  onClose: VoidFunction;
  userGroupId: number;
  setShowCloseButton?: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const [user, updateUser] = useObjectReducer<UserCreateEdit>({
    userGroupId: userGroupId,
  } as UserCreateEdit);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [, setUserId] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const userFormRef = useRef<HTMLVegaFormElement>(null);

  useEffect(() => {
    let showClose = true;

    switch (step) {
      case 0:
      case 1:
        setHeader("New User");
        setSubHeader("Add new user information below.");
        setErrorMessage("");
        break;
      case 2:
        switch (progressState) {
          case ProgressState.InProgress:
            setHeader("New User");
            setSubHeader("View the status of adding your user.");
            showClose = false;
            break;
          case ProgressState.Failed:
            setHeader("New User Failed");
            setSubHeader(
              'Click "Try Again" to try saving your changes again. To change or edit user information, click "Back." To stop adding a user and go back to the previous page, click "Cancel."'
            );
            break;
          case ProgressState.Succeeded:
            setHeader("New User Added");
            setSubHeader(
              `Click "Close" to return to the Users page, or click "Exit to Management" to navigate to the management dashboard.`
            );

            break;
        }
    }
    if (setShowCloseButton) setShowCloseButton(showClose);
  }, [step, progressState, setHeader, setSubHeader, setShowCloseButton]);

  const handleUserInformationSubmit = (data: Partial<UserCreateEdit>) => {
    updateUser({ type: "evolve", partial: data });
    setStep(1);
  };

  const handleSubmit = async (data: Partial<UserCreateEdit>) => {
    setStep(2);
    setProgressState(ProgressState.InProgress);

    updateUser({ type: "evolve", partial: data });

    const payload = {
      ...user,
      ...data,
    };
    const result = await insertUser(payload);

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setAllComplete();
      setUserId(result.userId ?? 0);
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(
        result.message ??
          "That's on us. You may try again now or come back later."
      );
    }
  };
  const handleBackClicked = () => {
    setStep((step) => Math.max(step - 1, 0));
  };

  return (
    <>
      {step === 0 ? (
        <VegaForm
          ref={userFormRef}
          data-vega-form="Userform"
          disableBlurValidation={true}
          onVegaFormSubmit={(e) => {
            e.preventDefault();
            handleUserInformationSubmit(e.detail as UserCreateEdit);
          }}
        >
          <VegaFlex direction="col" gap="size-20">
            <UserEntryForm user={user} userUpdater={updateUser} />
            <VegaFlex justifyContent="end" gap="size-12">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onCancel}
              />
              <VegaButton
                label="Next"
                icon="fa-regular fa-chevron-right"
                iconAlign="right"
                type="submit"
                variant="primary"
              />
            </VegaFlex>
          </VegaFlex>
        </VegaForm>
      ) : null}
      {step === 1 ? (
        <MerchantsClaimsSelection
          header="Assign User Merchants and Claims"
          user={user}
          onSubmit={handleSubmit}
          actionsSlot={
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
                  label="Add User"
                  iconAlign="right"
                  type="submit"
                  variant="primary"
                />
              </VegaFlex>
            </VegaFlex>
          }
        />
      ) : null}
      {step === 2 && equals(progressState, ProgressState.InProgress) ? (
        <UserAddProgress />
      ) : null}
      {step === 2 && equals(progressState, ProgressState.Succeeded) ? (
        <UserAddSuccess onClose={onClose} />
      ) : null}
      {step === 2 && equals(progressState, ProgressState.Failed) ? (
        <UserAddError
          message={errorMessage}
          onBack={() => {
            setStep(0);
          }}
          onCancel={onCancel}
          onTryAgain={() => {
            setProgressState(ProgressState.InProgress);
            handleSubmit(user);
          }}
        />
      ) : null}
    </>
  );
}
