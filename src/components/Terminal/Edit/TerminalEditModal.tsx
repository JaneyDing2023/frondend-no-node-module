"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import PageCard from "@/components/Page/PageCard";
import FailedCircleX from "@/components/images/FailedCircleX";
import { ITerminal, ITerminalMutationResult } from "@/types/terminal";
import { NoWhiteSpaceOnlyValidation } from "@/validationRules/NoWhiteSpaceOnlyValidation";
import {
  VegaButton,
  VegaFlex,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaLoadingIndicator,
  VegaModal,
  VegaProgressTracker,
} from "@globalpayments/vega-react";
import {
  VegaFormCustomEvent,
  VegaInputCustomEvent,
} from "@globalpayments/vega/dist/types/components";
import { useRef, useState } from "react";

export default function TerminalEditModal({
  terminal,
  open,
  onClose,
  onUpdate,
  updateTerminal,
}: {
  terminal: ITerminal;
  open: boolean;
  onClose: VoidFunction;
  onUpdate: VoidFunction;
  updateTerminal: (
    terminal: ITerminal,
    oldTerminalDescription: string
  ) => Promise<ITerminalMutationResult>;
}) {
  const [terminalName, setTerminalName] = useState(
    terminal.terminalDescription
  );
  const [step, setStep] = useState(0);
  const terminalForm = useRef<HTMLVegaFormElement>(null);
  const [modalHeader, setModalHeader] = useState("Edit Terminal");
  const [modalSubHeader, setModalSubHeader] = useState(
    "Edit the name of one of your Global Payments terminal devices."
  );
  const [editFailed, setEditFailed] = useState(false);
  const [editFailedMessage, setEditFailedMessage] = useState("");

  const onSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();
    try {
      setEditFailed(false);
      const result = await updateTerminal(
        { ...terminal, terminalDescription: terminalName },
        terminal.terminalDescription
      );

      if (result?.isSuccessful) {
        onUpdate();
      } else {
        throw new Error(result.message || "Unknown error occured.");
      }
    } catch (err) {
      setEditFailed(true);
      setModalHeader("Edit Terminal Device Failed");
      setModalSubHeader(
        `Click "Try again" to try saving your changes again. To change or edit terminal information, click "Back."` +
          ` To stop editing a terminal and go back to the previous page, click "Cancel."`
      );
      setEditFailedMessage(
        err instanceof Error ? err.message : "Unknown error occurred."
      );
    }
  };

  const handleStepForward = () => {
    setStep((step) => Math.min(step + 1, STEP_TITLES.length - 1));
  };
  const handleStepBack = () => {
    setStep((step) => Math.max(step - 1, 0));
    if (editFailed) {
      setEditFailed(false);
      setModalHeader("Edit Terminal");
      setModalSubHeader(
        "Edit the name of one of your Global Payments terminal devices."
      );
    }
  };

  const STEP_TITLES = ["Terminal Details", "Edit Terminal"];

  return (
    <VegaForm
      ref={terminalForm}
      data-vega-form="terminalForm"
      onVegaFormSubmit={onSubmit}
    >
      <VegaModal
        open={open}
        backdrop="static"
        handleClose={() => {
          onClose();
          return true;
        }}
      >
        <div slot="modal-title">
          <PageHeader
            textPrimary={modalHeader}
            textSecondary={modalSubHeader}
          />
        </div>
        <VegaFlex gap="size-20" direction="col">
          <VegaProgressTracker
            canClickStep={false}
            direction="horizontal"
            current={step}
            steps={STEP_TITLES}
          />
          {step === 0 ? (
            <>
              <VegaFlex direction="col" gap="size-20">
                <input
                  id="terminalId"
                  data-vega-form="terminalId"
                  type="hidden"
                />
                <VegaFlex gap="size-20" direction="col">
                  <PageCard
                    variant="border"
                    header="Terminal Details"
                    headerVariant="font-h6"
                  >
                    <VegaGrid gap="size-16">
                      <VegaInput
                        id="terminalName"
                        data-vega-form="terminalName"
                        label="Terminal Name"
                        required={true}
                        value={terminalName}
                        onVegaChange={(e: VegaInputCustomEvent<string>) =>
                          setTerminalName(e.detail)
                        }
                        maxLength={50}
                        validationRules={[NoWhiteSpaceOnlyValidation]}
                      />
                    </VegaGrid>
                  </PageCard>
                </VegaFlex>
                <VegaFlex justifyContent="end" gap="size-12">
                  <VegaButton
                    label="Cancel"
                    variant="secondary"
                    onVegaClick={onClose}
                  />
                  <VegaButton
                    label="Save Changes"
                    type="submit"
                    variant="primary"
                    onVegaClick={() => {
                      handleStepForward();
                      setModalHeader("Edit Terminal Status");
                      setModalSubHeader(
                        "View the status of editing your terminal device."
                      );
                    }}
                  />
                </VegaFlex>
              </VegaFlex>
            </>
          ) : null}
          {step === 1 ? (
            <>
              {!editFailed && (
                <ModalCard
                  title="Editing device..."
                  subTitle="Please stay on this screen while your changes are being saved."
                  icon={<VegaLoadingIndicator size="large" />}
                />
              )}
              {editFailed && (
                <VegaFlex direction="col" gap="size-20">
                  <ModalCard
                    title="Oops! We ran into a snag!"
                    subTitle={editFailedMessage}
                    icon={<FailedCircleX altText="Terminal edit failed" />}
                  />
                  <VegaFlex
                    justifyContent="space-between"
                    gap="size-12"
                    margin="size-8"
                  >
                    <VegaButton
                      label="Cancel"
                      variant="secondary"
                      onVegaClick={onClose}
                    />
                    <VegaFlex justifyContent="end" gap="size-8">
                      <VegaButton
                        label="Back"
                        variant="secondary"
                        icon="fa-solid fa-chevron-left"
                        onVegaClick={handleStepBack}
                      />
                      <VegaButton
                        label="Try Again"
                        icon="fa-solid fa-rotate-right"
                        variant="primary"
                        type="submit"
                        onVegaClick={() => {
                          setModalHeader("Edit Terminal Status");
                          setModalSubHeader(
                            "View the status of editing your terminal device."
                          );
                        }}
                      />
                    </VegaFlex>
                  </VegaFlex>
                </VegaFlex>
              )}
            </>
          ) : null}
        </VegaFlex>
      </VegaModal>
    </VegaForm>
  );
}
