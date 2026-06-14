"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import DeleteCircleTrash from "@/components/images/DeleteCircleTrash";
import FailedCircleX from "@/components/images/FailedCircleX";
import { ITerminal, ITerminalMutationResult } from "@/types/terminal";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
  VegaProgressTracker,
} from "@globalpayments/vega-react";
import { useState } from "react";

export default function DeleteTerminalModal({
  terminal,
  open,
  onClose,
  onDelete,
  removeTerminal,
}: {
  terminal: ITerminal;
  open: boolean;
  onClose: VoidFunction;
  onDelete: VoidFunction;
  removeTerminal: (terminal: ITerminal) => Promise<ITerminalMutationResult>;
}) {
  const [step, setStep] = useState(0);
  const [modalHeader, setModalHeader] = useState("Delete Terminal");
  const [modalSubHeader, setModalSubHeader] = useState(
    "Select to delete your terminal device or cancel."
  );
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [deleteFailedMessage, setDeleteFailedMessage] = useState("");
  const STEP_TITLES = ["Terminal Details", "Delete Terminal"];

  const handleDelete = async () => {
    try {
      handleStepForward();
      setDeleteFailed(false);
      const result = await removeTerminal(terminal);

      if (result.isSuccessful) {
        onDelete();
      } else {
        throw new Error(result.message || "Unknown error occured.");
      }
    } catch (err) {
      setModalHeader("Delete Terminal Device Failed");
      setModalSubHeader(
        'Click "Try Again" to try deleting your terminal again. To stop deleting a terminal and go back to ' +
          'the previous page, click "Cancel.'
      );
      setDeleteFailed(true);
      setDeleteFailedMessage(
        err instanceof Error ? err.message : "Unknown error occurred."
      );
    }
  };

  const setLoadingStatus = () => {
    setModalHeader("Delete Terminal Status");
    setModalSubHeader("View the status of deleting your terminal device.");
  };

  const handleStepForward = () => {
    setStep((step) => Math.min(step + 1, STEP_TITLES.length - 1));
  };

  return (
    <VegaModal
      open={open}
      size={{ L: "40%" }}
      backdrop="static"
      showCloseButton={true}
      handleClose={() => {
        onClose();
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader textPrimary={modalHeader} textSecondary={modalSubHeader} />
      </div>
      <VegaFlex gap="size-20" direction="col">
        <VegaProgressTracker
          canClickStep={false}
          direction="horizontal"
          current={step}
          steps={STEP_TITLES}
        />
        {step === 0 ? (
          <VegaFlex direction="col" gap="size-20">
            <ModalCard
              title={`Are you sure you want to delete terminal device with the name '${terminal.terminalDescription}'?`}
              subTitle="This action cannot be undone."
              icon={<DeleteCircleTrash altText="Delete icon" />}
            />
            <VegaFlex justifyContent="end" gap="size-12">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={onClose}
              />
              <VegaButton
                label="Delete Terminal"
                variant="primary"
                danger={true}
                onVegaClick={() => {
                  setLoadingStatus();
                  handleDelete();
                }}
              />
            </VegaFlex>
          </VegaFlex>
        ) : null}
        {step === 1 ? (
          <>
            {!deleteFailed ? (
              <ModalCard
                title="Deleting device..."
                subTitle="Please stay on this screen while your terminal is being deleted."
                icon={<VegaLoadingIndicator size="large" />}
              />
            ) : null}
            {deleteFailed ? (
              <VegaFlex direction="col" gap="size-20">
                <ModalCard
                  title="Oops! We ran into a snag!"
                  subTitle={deleteFailedMessage}
                  icon={<FailedCircleX altText="Delete terminal failed" />}
                />
                <VegaFlex justifyContent="end" gap="size-12" margin="size-8">
                  <VegaButton
                    label="Cancel"
                    variant="secondary"
                    onVegaClick={onClose}
                  />
                  <VegaButton
                    label="Try Again"
                    icon="fa-solid fa-rotate-right"
                    variant="primary"
                    onVegaClick={() => {
                      setLoadingStatus();
                      handleDelete();
                    }}
                  />
                </VegaFlex>
              </VegaFlex>
            ) : null}
          </>
        ) : null}
      </VegaFlex>
    </VegaModal>
  );
}
