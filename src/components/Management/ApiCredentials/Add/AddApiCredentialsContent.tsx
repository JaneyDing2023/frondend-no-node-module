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
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import { equals } from "ramda";
import { useEffect, useState } from "react";
import MerchantsClaimsSelection from "../../User/MerchantsClaimsSelection/MerchantsClaimsSelection";
import ApiCredentialEntryForm from "./AddApiCredentialEntryForm";
import AddApiCredentialsError from "./AddApiCredentialsError";
import AddApiCredentialsProgress from "./AddApiCredentialsProgress";
import AddApiCredentialsSuccess from "./AddApiCredentialsSuccess";

export const addCredentialsSteps = [
  "User Information",
  "Claims",
  "Saving Changes",
];

export default function AddApiCredentialsContent({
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
  const [errorMessage, setErrorMessage] = useState("");

  const handleBack = () => {
    setStep((step) => Math.max(step - 1, 0));
  };

  const handleCredentialsSubmit = (partial: Partial<UserCreateEdit>) => {
    updateUser({ type: "evolve", partial });
    setStep(1);
  };

  const handleMerchantsClaimsSubmit = async (
    partial: Partial<UserCreateEdit>
  ) => {
    setStep(2);
    setProgressState(ProgressState.InProgress);
    updateUser({ type: "evolve", partial });

    const payload = {
      ...user,
      ...partial,
      role: "1",
      firstName: "api",
      lastName: "user",
    };
    const result = await insertUser(payload);

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setAllComplete();
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(
        result.message ??
          "That's on us. You may try again now or come back later."
      );
    }
  };

  useEffect(() => {
    let showClose = true;

    switch (step) {
      case 0:
      case 1:
        setHeader("New API Credentials");
        setSubHeader("Add new API Credentials information below.");
        setErrorMessage("");
        break;
      case 2:
        switch (progressState) {
          case ProgressState.InProgress:
            setHeader("New API Credentials");
            setSubHeader("View the status of adding your API Credentials.");
            showClose = false;
            break;
          case ProgressState.Failed:
            setHeader("New API Credentials Failed");
            setSubHeader(
              'Click "Try Again" to try saving your changes again. To change or edit API Credentials information, click "Back." To stop adding API Credentials and go back to the previous page, click "Cancel."'
            );
            break;
          case ProgressState.Succeeded:
            setHeader("New API Credentials Added");
            setSubHeader(
              `Click "Close" to return to the API Credentials page, or click "Exit to Management" to navigate to the management dashboard.`
            );

            break;
        }
    }
    if (setShowCloseButton) setShowCloseButton(showClose);
  }, [step, progressState, setHeader, setSubHeader, setShowCloseButton]);

  if (step === 0) {
    return (
      <ApiCredentialEntryForm
        credential={user}
        onSubmit={handleCredentialsSubmit}
        onCancel={onCancel}
      />
    );
  } else if (step === 1) {
    return (
      <MerchantsClaimsSelection
        header="Assign API Credential Merchants and Claims"
        user={user}
        onSubmit={handleMerchantsClaimsSubmit}
        actionsSlot={
          <VegaFlex justifyContent="space-between" gap="size-12">
            <VegaButton
              id="add-credential-merchantclaims-cancel"
              label="Cancel"
              variant="secondary"
              onVegaClick={onCancel}
            />
            <VegaFlex gap="size-12">
              <VegaButton
                id="add-credential-merchantclaims-back"
                label="Back"
                icon="fa-solid fa-chevron-left"
                variant="secondary"
                onVegaClick={handleBack}
              />
              <VegaButton
                id="add-credential-merchantclaims-submit"
                label="Add API Credential"
                iconAlign="right"
                type="submit"
                variant="primary"
              />
            </VegaFlex>
          </VegaFlex>
        }
      />
    );
  } else if (step === 2) {
    if (equals(progressState, ProgressState.InProgress)) {
      return <AddApiCredentialsProgress />;
    } else if (equals(progressState, ProgressState.Succeeded)) {
      return <AddApiCredentialsSuccess onClose={onClose} />;
    } else if (equals(progressState, ProgressState.Failed)) {
      return (
        <AddApiCredentialsError
          message={errorMessage}
          onBack={() => {
            setStep(1);
          }}
          onCancel={onCancel}
          onTryAgain={() => {
            setProgressState(ProgressState.InProgress);
            handleMerchantsClaimsSubmit(user);
          }}
        />
      );
    }
  }
}
