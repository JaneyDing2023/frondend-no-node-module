"use client";

import { unlockUser } from "@/app/api/UserActions";
import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import UnlockUserIcon from "@/components/images/UnlockUserIcon";
import ModalCard from "@/components/ModalCard/ModalCard";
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
import { ReactNode, useState } from "react";

const getTextConfig = (user: IUser) => {
  const isMerchant = user.role === "Merchant";
  return {
    headerTitle: "Unlock Account",
    headerSubtitle: isMerchant
      ? "Remove the lock on a API user's account due to failed log-in attempts."
      : "Remove the lock on a user's account due to failed log-in attempts.",
    modalTitle: isMerchant
      ? `Would you like to unlock ${user.userName}'s API Credential?`
      : `Would you like to unlock ${user.userName}?`,
    modalSubtitle: isMerchant
      ? "This action will restore the ability for the API user to log-in."
      : "This action will restore the ability for the user to log-in.",
    successHeader: isMerchant
      ? `${user.userName}'s API Unlocked`
      : `${user.userName} Unlocked`,
    successSubHeader: `Click "Close" to return to the ${isMerchant ? "API credentials" : "Users"} page, or click "Exit to Management" to navigate to the management dashboard.`,
    successSubtitle: isMerchant
      ? "Your API user account has been unlocked."
      : "Your user account has been unlocked.",
    progressTitle: isMerchant ? "Saving Changes..." : "Unlocking Account...",
    progressSubtitle: isMerchant
      ? "View the status of unlocking this API user's account."
      : "View the status of unlocking this user's account.",
  };
};

export default function UnlockUserContent({
  user,
  onCancel,
  headerSlotRender,
  setShowCloseButton,
}: {
  user: IUser;
  onCancel: VoidFunction;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  setShowCloseButton?: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const params = useParams<UserRoute>();
  const { push } = useRouter();

  const textConfig = getTextConfig(user);

  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [header, setHeader] = useState(textConfig.headerTitle);
  const [subHeader, setSubHeader] = useState(textConfig.headerSubtitle);
  const [failureMessage, setFailureMessage] = useState(
    "An Unknown error occured"
  );

  const showCloseButton = (value: boolean) => {
    if (setShowCloseButton) {
      setShowCloseButton(value);
    }
  };

  const handleUnlock = async () => {
    setProgressState(ProgressState.InProgress);
    showCloseButton(false);
    setSubHeader(textConfig.progressSubtitle);

    const result = await unlockUser(Number(params.id));

    showCloseButton(true);
    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setHeader(textConfig.successHeader);
      setSubHeader(textConfig.successSubHeader);
    } else {
      setProgressState(ProgressState.Failed);
      setHeader("Unlock Account Failed");
      setSubHeader(
        `Click "Try Again" to try unlocking this account again. To go back to the previous page, click "Cancel."`
      );

      if (result.message) {
        setFailureMessage(result.message);
      }
    }
  };

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader textPrimary={header} textSecondary={subHeader} />
          )
        : null}
      <VegaFlex direction="col" gap="size-20">
        {equals(progressState, ProgressState.NotStarted) ? (
          <VegaFlex direction="col" gap="size-20">
            <ModalCard
              title={textConfig.modalTitle}
              subTitle={textConfig.modalSubtitle}
              icon={<UnlockUserIcon altText="unlock user" />}
            />
            <VegaFlex direction="row" gap="size-8" justifyContent="end">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onCancel}
              />
              <VegaButton label="Unlock Account" onVegaClick={handleUnlock} />
            </VegaFlex>
          </VegaFlex>
        ) : null}
        {equals(progressState, ProgressState.InProgress) ? (
          <ModalCard
            title={textConfig.progressTitle}
            subTitle="Please stay on this screen while your request is being processed."
            icon={<VegaLoadingIndicator size="large" />}
          />
        ) : null}
        {equals(progressState, ProgressState.Succeeded) ? (
          <VegaFlex direction="col" gap="size-20">
            <ModalCard
              title="Successful!"
              subTitle={textConfig.successSubtitle}
              icon={<SuccessCircleCheck altText="SuccessIcon" />}
            />
            <VegaFlex direction="row" gap="size-8" justifyContent="end">
              <VegaButton
                label="Exit To Management"
                icon="fa-solid fa-share"
                variant="secondary"
                onVegaClick={() => push(`/${params.merchant}/management`)}
              />
              <VegaButton label="Close" onVegaClick={onCancel} />
            </VegaFlex>
          </VegaFlex>
        ) : null}
        {equals(progressState, ProgressState.Failed) ? (
          <VegaFlex direction="col" gap="size-20">
            <ModalCard
              title="Oops! We ran into a snag!"
              subTitle={failureMessage}
              icon={<FailedCircleX altText="FailedIcon" />}
            />
            <VegaFlex
              direction="row"
              gap="size-8"
              justifyContent="space-between"
            >
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onCancel}
              />
              <VegaButton label="Try Again" onVegaClick={handleUnlock} />
            </VegaFlex>
          </VegaFlex>
        ) : null}
      </VegaFlex>
    </>
  );
}
