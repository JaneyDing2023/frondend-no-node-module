"use client";

import { deactivateUser } from "@/app/api/UserActions";
import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import UnlockUserIcon from "@/components/images/UnlockUserIcon";
import ModalCard from "@/components/ModalCard/ModalCard";
import { usePossessive } from "@/hooks/usePossessive";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import UserRoute from "@/types/routes/UserRoute";
import { IUser } from "@/types/User.types";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";

export default function DeactivateApiCredentialsContent({
  user,
  onCancel,
  onDone,
  setShowCloseButton,
}: {
  user: IUser;
  onCancel: VoidFunction;
  onDone: VoidFunction;
  setShowCloseButton?: (value: boolean) => void;
}) {
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [errorMessage, setErrorMessage] = useState("");
  const [header, setHeader] = useState("");
  const [subHeader, setSubHeader] = useState("");
  const [step, setStep] = useState(0);
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  const possessiveUserName = usePossessive(user.userName);

  useEffect(() => {
    let showClose = true;

    switch (step) {
      case 0:
        setHeader("Deactivate Account");
        setSubHeader(
          "Deactivate this API user’s account to remove their ability to log in."
        );
        setErrorMessage("");
        break;
      case 1:
        switch (progressState) {
          case ProgressState.InProgress:
            showClose = false;
            setHeader("Deactivate Account");
            setSubHeader(
              "View the status of deactivating this API user’s account."
            );
            break;
          case ProgressState.Failed:
            setHeader("Deactivate Account Failed");
            setSubHeader(
              'Click "Try Again" to try deactivating this account again. To go back to the previous page, click "Cancel."'
            );
            break;
          case ProgressState.Succeeded:
            setHeader(`${possessiveUserName} API Deactivated`);
            setSubHeader(
              'Click "Close" to return to the API credentials page, or click "Exit to Management" to navigate to the management dashboard.'
            );
            break;
        }
    }

    if (setShowCloseButton) {
      setShowCloseButton(showClose);
    }
  }, [step, progressState, setHeader, setSubHeader, setShowCloseButton]);

  const handleSubmit = async () => {
    setStep(1);
    setProgressState(ProgressState.InProgress);

    const response = await deactivateUser(user);

    if (response.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(
        response.message ||
          "That's on us. You may try again now or come back later."
      );
    }
  };

  return (
    <>
      <div slot="modal-title">
        <PageHeader textPrimary={header} textSecondary={subHeader} />
      </div>
      <VegaFlex direction="col" gap="size-20">
        {step === 0 ? (
          <VegaFlex direction="col" gap="size-20">
            <ModalCard
              title={`Are you sure you want to deactivate ${possessiveUserName} API?`}
              subTitle="This action can be reverted at any time."
              icon={<UnlockUserIcon altText="Deactivate Account." />}
            />
            <VegaFlex gap="size-8" justifyContent="end">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onCancel}
              />
              <VegaButton
                label="Deactivate Account"
                onVegaClick={handleSubmit}
              />
            </VegaFlex>
          </VegaFlex>
        ) : null}
        {step === 1 ? (
          <>
            {equals(progressState, ProgressState.InProgress) ? (
              <VegaFlex direction="col" gap="size-20">
                <ModalCard
                  title="Saving changes..."
                  subTitle="Please stay on this screen while your request is being processed."
                  icon={<VegaLoadingIndicator size="large" />}
                />
              </VegaFlex>
            ) : null}
            {equals(progressState, ProgressState.Succeeded) ? (
              <VegaFlex direction="col" gap="size-20">
                <ModalCard
                  title="Successful!"
                  subTitle="This API user account has been deactivated."
                  icon={
                    <SuccessCircleCheck altText="API User Deactivated Successfully." />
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
                      label="Try Again"
                      variant="primary"
                      icon="fa-solid fa-rotate-right"
                      onVegaClick={handleSubmit}
                    />
                  </VegaFlex>
                </VegaFlex>
              </VegaFlex>
            ) : null}
          </>
        ) : null}
      </VegaFlex>
    </>
  );
}
