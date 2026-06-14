"use client";

import { updateUser } from "@/app/api/UserActions";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "@/components/ProgressTracker/ProgressTracker.types";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useRouter } from "@/i18n/navigation";
import { UserCreateEdit } from "@/types/User.types";
import { ProgressState } from "@/types/enums/ProgressState";
import UserRoute from "@/types/routes/UserRoute";
import { VegaButton, VegaFlex, VegaForm } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";
import MerchantsClaimsSelection from "../MerchantsClaimsSelection/MerchantsClaimsSelection";
import UserEditError from "./UserEditError";
import UserEditForm from "./UserEditForm";
import UserEditProgress from "./UserEditProgress";
import UserEditSuccess from "./UserEditSuccess";

export const editUserSteps = ["User Information", "Claims", "Saving Changes"];

export default function UserEditContent({
  defaultUser,
  step,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
  onDone,
  onClose,
  setShowCloseButton,
}: {
  defaultUser: UserCreateEdit;
  step: number;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
  onDone: VoidFunction;
  onClose: VoidFunction;
  setShowCloseButton?: (value: boolean) => void;
}) {
  const [user, setUser] = useObjectReducer<UserCreateEdit>(defaultUser);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [errorMessage, setErrorMessage] = useState("");
  const { push } = useRouter();

  const params = useParams<UserRoute>();

  useEffect(() => {
    let showClose = true;

    switch (step) {
      case 0:
      case 1:
        setHeader("Edit User");
        setSubHeader("Edit personal information or claims");
        setErrorMessage("");
        break;
      case 2:
        switch (progressState) {
          case ProgressState.InProgress:
            showClose = false;
            setHeader("Edit User");
            setSubHeader("View the status of editing your User.");
            break;
          case ProgressState.Failed:
            setHeader("Edit User Failed");
            setSubHeader(
              'Click "Try Again" to try updating the User again. To change the User information, click "Back". To stop editing a User and go back to the Users Dashboard, click "Cancel".'
            );
            break;
          case ProgressState.Succeeded:
            setHeader("User Edited");
            setSubHeader(
              `Click "Close" to return to the Users page, or click "Exit to Management" to navigate to the management dashboard.`
            );
            break;
        }
    }
    if (setShowCloseButton) {
      setShowCloseButton(showClose);
    }
  }, [step, progressState, setHeader, setSubHeader, setShowCloseButton]);

  const handleUserInformationSubmit = (data: Partial<UserCreateEdit>) => {
    setUser({ type: "evolve", partial: data });
    setStep(1);
  };

  const handleSubmit = async (data: Partial<UserCreateEdit>) => {
    setStep(2);
    setProgressState(ProgressState.InProgress);

    setUser({ type: "evolve", partial: data });

    const payload = {
      ...user,
      ...data,
    };
    const result = await updateUser(payload);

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
  const handleBackClicked = () => {
    setStep((step) => Math.max(step - 1, 0));
  };

  return (
    <>
      {step === 0 ? (
        <VegaForm
          data-vega-form="Userform"
          disableBlurValidation={true}
          onVegaFormSubmit={(e) => {
            e.preventDefault();

            handleUserInformationSubmit(e.detail as UserCreateEdit);
          }}
        >
          <VegaFlex direction="col" gap="size-20">
            <UserEditForm user={user} userUpdater={setUser} />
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
                  label="Save Changes"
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
        <UserEditProgress />
      ) : null}
      {step === 2 && equals(progressState, ProgressState.Succeeded) ? (
        <UserEditSuccess onDone={onDone} onClose={onClose} />
      ) : null}
      {step === 2 && equals(progressState, ProgressState.Failed) ? (
        <UserEditError
          message={errorMessage}
          onBack={() => {
            setStep(0);
          }}
          onCancel={() => {
            push(`/${params.merchant}/management/users/${params.id}/details`);
          }}
          onTryAgain={() => {
            setProgressState(ProgressState.InProgress);
            handleSubmit(user);
          }}
        />
      ) : null}
    </>
  );
}
