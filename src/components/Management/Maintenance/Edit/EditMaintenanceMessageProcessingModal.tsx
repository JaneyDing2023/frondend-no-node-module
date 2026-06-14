"use client";
import { revalidateMaintenanceMessages } from "@/app/api/maintenanceMessages/MaintenanceMessageActions";
import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals, not } from "ramda";
import { useEffect, useState } from "react";

export default function EditMaintenanceMessageProcessingModal({
  progressState,
  errorMessage,
  open,
  setOpen,
  onTryAgain,
}: {
  progressState: ProgressState;
  errorMessage: string;
  open: boolean;
  setOpen: (isOpen: boolean) => void;
  onTryAgain: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  const [modalHeader, setModalHeader] = useState("Edit Maintenance Message");
  const [modalSubHeader, setModalSubHeader] = useState(
    "View the status of editing your Maintenance Message."
  );

  useEffect(() => {
    switch (progressState) {
      case ProgressState.InProgress:
        setModalHeader("Edit Maintenance Message");
        setModalSubHeader(
          "View the status of editing your Maintenance Message."
        );
        break;
      case ProgressState.Failed:
        setModalHeader("Edit Maintenance Message Failed");
        setModalSubHeader(
          'Click "Try Again" to try edutubg your maintenance message again. To stop editing a maintenance message and go back to the previous page, click "Cancel."'
        );
        break;
      case ProgressState.Succeeded:
        setModalHeader("Edited Maintenance Message");
        setModalSubHeader(
          'Click "Close" to return to the Maintenance Messages page, or click "Exit to Management" to navigate to the management dashboard.'
        );
    }
  }, [progressState]);

  const navigate = () => push(`/${params.merchant}/management/maintenance`);

  const handleOnClose = () => {
    if (equals(progressState, ProgressState.Succeeded)) {
      navigate();
    }
    setOpen(false);
    return true;
  };

  return (
    <VegaModal
      backdrop="static"
      open={open}
      onVegaClose={handleOnClose}
      showCloseButton={not(equals(progressState, ProgressState.InProgress))}
    >
      <div slot="modal-title">
        <PageHeader textPrimary={modalHeader} textSecondary={modalSubHeader} />
      </div>
      <VegaFlex direction="col" gap="size-20">
        {equals(progressState, ProgressState.InProgress) ? (
          <ModalCard
            title="Saving Maintenance Message..."
            subTitle="Please stay on this screen while your changes are being saved."
            icon={<VegaLoadingIndicator size="large" />}
          />
        ) : null}
        {equals(progressState, ProgressState.Failed) ? (
          <>
            <ModalCard
              title="Oops! We ran into a snag!"
              subTitle={errorMessage}
              icon={<FailedCircleX altText="Failed icon" />}
            />
            <VegaFlex
              direction="row"
              justifyContent="space-between"
              gap="size-8"
            >
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={navigate}
              />
              <VegaFlex direction="row" justifyContent="end" gap="size-8">
                <VegaButton
                  label="Back"
                  variant="secondary"
                  icon="fa-solid fa-chevron-left"
                  onVegaClick={() => setOpen(false)}
                />
                <VegaButton
                  label="Try Again"
                  icon="fa-solid fa-rotate-right"
                  onVegaClick={onTryAgain}
                />
              </VegaFlex>
            </VegaFlex>
          </>
        ) : null}
        {equals(progressState, ProgressState.Succeeded) ? (
          <>
            <ModalCard
              title="Success!"
              subTitle="Your changes to maintenance messages have been saved."
              icon={<SuccessCircleCheck altText="Success icon" />}
            />
            <VegaFlex direction="row" justifyContent="end" gap="size-8">
              <VegaButton
                label="Exit to Management"
                variant="secondary"
                icon="fa-solid fa-share"
                onVegaClick={() => push(`/${params.merchant}/management`)}
              />
              <VegaButton
                label="Close"
                onVegaClick={() => {
                  revalidateMaintenanceMessages();
                  navigate();
                }}
              />
            </VegaFlex>
          </>
        ) : null}
      </VegaFlex>
    </VegaModal>
  );
}
