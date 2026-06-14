"use client";

import { authClient } from "@/app/[locale]/auth/client";
import { linkExistingProfile } from "@/app/api/UserActions";
import { LinkUserRequest } from "@/types/LinkUserRequest";
import { Application } from "@/types/enums/Application";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaButton,
  VegaFlex,
  VegaForm,
  VegaInput,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";
import { v4 } from "uuid";
import ModalCard from "../ModalCard/ModalCard";
import PageCard from "../Page/PageCard";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "../ProgressTracker/ProgressTracker.types";
import FailedCircleX from "../images/FailedCircleX";
import SuccessCircleCheck from "../images/SuccessCircleCheck";

export default function LinkProfileContent({
  step,
  setShowCloseButton,
  setStep,
  setAllComplete,
  setHeader,
  setSubHeader,
  onCancel,
}: {
  step: number;
  setShowCloseButton: (value: boolean) => void;
  setStep: SetStepDispatcher;
  setAllComplete: VoidFunction;
  setHeader: SetHeaderDispatcher;
  setSubHeader: SetSubHeaderDispatcher;
  onCancel: VoidFunction;
}) {
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const { data: session, refetch } = authClient.useSession();
  const [userName, setUserName] = useState("");
  const [userPass, setUserPass] = useState("");
  const [failedMessage, setFailedMessage] = useState("");

  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const currentPage = usePathname();

  useEffect(() => {
    switch (step) {
      case 0:
        setHeader("Link Existing User Profile");
        setSubHeader(
          "Enter a username and password to link an existing user profile."
        );
        break;
      case 1:
        switch (progressState) {
          case ProgressState.InProgress:
            setShowCloseButton(false);
            setHeader("Link Profile Status");
            setSubHeader("View the status of linking your profile.");
            break;
          case ProgressState.Failed:
            setShowCloseButton(true);
            setHeader("Link Profile Failed");
            setSubHeader(
              'Click "Try Again" to try linking your profile again. To check account information, click "Back." To stop and go back to the previous page, click "Cancel."'
            );
            break;
          case ProgressState.Succeeded:
            setShowCloseButton(true);
            setHeader("Linked Profile");
            setSubHeader(
              "Click “Exit to Dashboard” to navigate to the dashboard."
            );
        }
    }
  });

  const onSubmit = async () => {
    setStep(1);
    setProgressState(ProgressState.InProgress);
    setShowCloseButton(false);

    const request: LinkUserRequest = {
      globalTransactionId: v4(),
      application: Application.VirtualTerminal,
      mainUser: {
        userId: session?.user?.userId,
      },
      userToLink: {
        userName: userName,
      },
      password: userPass,
    };

    const result = await linkExistingProfile(request);

    setShowCloseButton(true);
    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      refetch();
    } else {
      setProgressState(ProgressState.Failed);
      setFailedMessage(
        result.returnMessages?.flatMap((x) => x.messageText).join(" ") ??
          "Unknown error occured"
      );
    }
    setAllComplete();
  };

  const onBack = () => {
    setProgressState(ProgressState.NotStarted);
    setStep(0);
  };

  return (
    <VegaFlex direction="col" gap="size-20">
      {equals(step, 0) && equals(ProgressState.NotStarted, progressState) ? (
        <VegaForm onVegaFormSubmit={onSubmit} data-vega-form="linkUserForm">
          <PageCard
            variant="border"
            header="Account Details"
            headerVariant="font-h5"
          >
            <VegaFlex gap="size-8" direction="col">
              <VegaInput
                data-vega-form="userName"
                label="Username"
                required
                maxLength={50}
                onVegaChange={(e) => setUserName(e.detail)}
                value={userName}
              />
              <VegaInput
                data-vega-form="password"
                label="Password"
                required
                prefixIcon="far fa-lock-keyhole"
                placeholder="Password"
                type="password"
                maxLength={100}
                onVegaChange={(e) => setUserPass(e.detail)}
                value={userPass}
              />
            </VegaFlex>
          </PageCard>
          <VegaFlex
            direction="row"
            justifyContent="end"
            gap="size-12"
            margin={{ top: "size-20" }}
          >
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={onCancel}
            />
            <VegaButton label="Link Profile" type="submit" />
          </VegaFlex>
        </VegaForm>
      ) : null}
      {equals(step, 1) && equals(ProgressState.InProgress, progressState) ? (
        <ModalCard
          title="Linking Profiles..."
          subTitle="Please stay on this screen while your changes are being saved."
          icon={<VegaLoadingIndicator size="large" />}
        />
      ) : null}
      {equals(step, 1) && equals(ProgressState.Succeeded, progressState) ? (
        <>
          <ModalCard
            title="Successful!"
            subTitle='Your profile has been linked. to switch to this account, select "Switch Profile" under your profile dropdown.'
            icon={<SuccessCircleCheck altText="success icon" />}
          />
          <VegaFlex direction="row" justifyContent="end" gap="size-8">
            <VegaButton
              label="Switch Profiles"
              variant="secondary"
              icon="fas fa-repeat"
              onVegaClick={() => {
                push(`/${params.locale}/profile?callbackUrl=${currentPage}`);
              }}
            />
            <VegaButton
              label="Exit to Dashboard"
              icon="fas fa-share"
              onVegaClick={() => {
                onCancel();
                push(`/${params.locale}/${params.merchant}/`);
              }}
            />
          </VegaFlex>
        </>
      ) : null}
      {equals(step, 1) && equals(ProgressState.Failed, progressState) ? (
        <>
          <ModalCard
            title="Oops! We ran into a snag!"
            subTitle={failedMessage}
            icon={<FailedCircleX altText="failed icon" />}
          />
          <VegaFlex justifyContent="space-between">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={onCancel}
            />
            <VegaFlex justifyContent="end" gap="size-8">
              <VegaButton
                label="Back"
                variant="secondary"
                onVegaClick={onBack}
                icon="fa-solid fa-chevron-left"
              />
              <VegaButton
                label="Try Again"
                variant="primary"
                icon="fa-solid fa-rotate-right"
                onVegaClick={onSubmit}
              />
            </VegaFlex>
          </VegaFlex>
        </>
      ) : null}
    </VegaFlex>
  );
}
