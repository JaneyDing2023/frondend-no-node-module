"use client";

import {
  deleteMerchantMaintenanceMessage,
  revalidateMaintenanceMessages,
} from "@/app/api/maintenanceMessages/MaintenanceMessageActions";
import PageHeader from "@/components/Common/PageHeader";
import PageLoader from "@/components/Common/PageLoader/PageLoader";
import DeleteCircleTrash from "@/components/images/DeleteCircleTrash";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import MaintenanceMessageRoute from "@/types/routes/MaintenanceMessageRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useCallback, useState } from "react";

export default function MaintenanceMessageDeleteModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<MaintenanceMessageRoute>();

  const [header, setHeader] = useState("Delete Maintenance Message");
  const [subHeader, setSubHeader] = useState(
    "Select to delete your maintenance message or cancel."
  );
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [showClose, setShowClose] = useState(true);
  const [errorMessage, setErrorMessage] = useState("Unknown Error Occured");
  const [showLoader, setShowLoader] = useState(false);

  const handleDeleteClicked = useCallback(async () => {
    setProgressState(ProgressState.InProgress);
    setShowClose(false);
    setSubHeader("View the status of deleting your Maintenance Message.");

    const result = await deleteMerchantMaintenanceMessage(
      params.merchant,
      Number(params.id)
    );

    setShowClose(true);
    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setHeader("Maintenance Message Deleted");
      setSubHeader(
        "Click “Close” to return to the maintenance messages page, or click “Exit to Management” to navigate to the management dashboard."
      );
    } else {
      setProgressState(ProgressState.Failed);
      setHeader("Delete Maintenance Message Failed");
      setSubHeader(
        `Click "Try Again" to try deleting your maintenance message again. To stop deleting a maintenance message and go back to the previous page, click "Cancel."`
      );

      if (result.message) {
        setErrorMessage(result.message);
      }
    }
  }, [params.id, params.merchant]);

  const handleClose = useCallback(
    async (url: string) => {
      setShowLoader(true);
      onClose();
      await revalidateMaintenanceMessages();
      push(url);
    },
    [onClose, push]
  );

  return (
    <>
      <VegaModal
        backdrop="static"
        showCloseButton={showClose}
        handleClose={() => {
          handleClose(`/${params.merchant}/management/maintenance`);
          return true;
        }}
        open={isOpen}
      >
        <div slot="modal-title">
          <PageHeader textPrimary={header} textSecondary={subHeader} />
        </div>
        <VegaFlex direction="col" gap="size-20">
          {equals(progressState, ProgressState.NotStarted) ? (
            <>
              <ModalCard
                title="Are you sure you want to delete this maintenance message?"
                subTitle="This action cannot be undone."
                icon={<DeleteCircleTrash altText="Delete Message Icon" />}
              />
              <VegaFlex direction="row" justifyContent="end" gap="size-16">
                <VegaButton
                  label="Cancel"
                  variant="secondary"
                  onVegaClick={onClose}
                />
                <VegaButton
                  label="Delete Message"
                  danger
                  onVegaClick={handleDeleteClicked}
                />
              </VegaFlex>
            </>
          ) : null}
          {equals(progressState, ProgressState.InProgress) ? (
            <>
              <ModalCard
                title="Deleting Maintenance Message..."
                subTitle="Please stay on this screen while your changes are being saved."
                icon={<VegaLoadingIndicator size="large" />}
              />
            </>
          ) : null}
          {equals(progressState, ProgressState.Succeeded) ? (
            <>
              <ModalCard
                title="Success!"
                subTitle="Your maintenance message has been deleted. This action cannot be undone."
                icon={<SuccessCircleCheck altText="Success Icon" />}
              />
              <VegaFlex direction="row" justifyContent="end" gap="size-16">
                <VegaButton
                  label="Exit To Management"
                  icon="fa-solid fa-share"
                  variant="secondary"
                  onVegaClick={() => {
                    handleClose(`/${params.merchant}/management`);
                  }}
                />
                <VegaButton
                  label="Close"
                  onVegaClick={() =>
                    handleClose(`/${params.merchant}/management/maintenance`)
                  }
                />
              </VegaFlex>
            </>
          ) : null}
          {equals(progressState, ProgressState.Failed) ? (
            <>
              <ModalCard
                title="Oops! We ran into a snag!"
                subTitle={errorMessage}
                icon={<FailedCircleX altText="Failed Icon" />}
              />
              <VegaFlex direction="row" justifyContent="end" gap="size-16">
                <VegaButton
                  label="Cancel"
                  variant="secondary"
                  onVegaClick={onClose}
                />
                <VegaButton
                  label="Try Again"
                  icon="fa-solid fa-rotate-right"
                  onVegaClick={handleDeleteClicked}
                />
              </VegaFlex>
            </>
          ) : null}
        </VegaFlex>
      </VegaModal>
      {showLoader && <PageLoader />}
    </>
  );
}
