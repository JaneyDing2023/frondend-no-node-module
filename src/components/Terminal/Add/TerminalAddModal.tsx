"use client";

import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import PageCard from "@/components/Page/PageCard";
import FailedCircleX from "@/components/images/FailedCircleX";
import useObjectReducer from "@/hooks/useObjectReducer";
import { IActivateTerminalResult } from "@/types/terminal";
import { IError } from "@/types/terminal/ITerminalAddResponse";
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
import { VegaFormCustomEvent } from "@globalpayments/vega/dist/types/components";
import { join, pluck } from "ramda";
import { useRef, useState } from "react";
import { ITerminalAddModalForm } from "./TerminalAddModal.types";

export default function TerminalAddModal({
  open,
  activateTerminal,
  onAdd,
  onClose,
}: {
  open: boolean;
  activateTerminal: (
    terminalName: string,
    activationCode: string
  ) => Promise<IActivateTerminalResult>;
  onAdd: VoidFunction;
  onClose: VoidFunction;
}) {
  const terminalForm = useRef<HTMLVegaFormElement>(null);
  const [newTerminal, setNewTerminal] = useObjectReducer<ITerminalAddModalForm>(
    {
      terminalName: "",
      activationCode: "",
    }
  );
  const [step, setStep] = useState(0);
  const [modalHeader, setModalHeader] = useState("New Terminal");
  const [modalSubHeader, setModalSubHeader] = useState(
    "Add a new Global Payments terminal to your device manager."
  );
  const [addFailed, setAddFailed] = useState(false);
  const [addFailedMessage, setAddFailedMessage] = useState<IError[]>([]);

  const onSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();
    handleStepForward();
    try {
      setAddFailed(false);
      const result = await activateTerminal(
        newTerminal.terminalName,
        newTerminal.activationCode
      );
      if (result?.isSuccessful) {
        onAdd();
      } else {
        setModalHeader("New Terminal Device Failed");
        setModalSubHeader(
          'Click "Try Again" to try connecting again. To change or edit terminal information, click "Back." ' +
            'To stop adding a terminal and go back to the previous page, click "Cancel."'
        );
        setAddFailed(true);
        setAddFailedMessage(
          result.errors || [
            {
              message: "Unknown Issue while adding terminal.",
              memberName: "",
            },
          ]
        );
      }
    } catch (err) {
      setModalHeader("New Terminal Device Failed");
      setModalSubHeader(
        'Click "Try Again" to try connecting again. To change or edit terminal information, click "Back." ' +
          'To stop adding a terminal and go back to the previous page, click "Cancel."'
      );
      setAddFailed(true);
      setAddFailedMessage([
        {
          message:
            err instanceof Error ? err.message : "Unknown error occurred",
          memberName: "",
        },
      ]);
    }
  };

  const STEP_TITLES = ["Terminal Details", "Connect Terminal"];

  const handleStepForward = () => {
    setStep((step) => Math.min(step + 1, STEP_TITLES.length - 1));
  };

  const handleStepBack = () => {
    setStep((step) => Math.max(step - 1, 0));
    if (addFailed) {
      setAddFailed(false);
      setModalHeader("New Terminal");
      setModalSubHeader(
        "Add a new Global Payments terminal to your device manager."
      );
    }
  };
  return (
    <VegaForm
      ref={terminalForm}
      data-vega-form="terminalform"
      disableBlurValidation={true}
      onVegaFormSubmit={onSubmit}
    >
      <VegaModal
        open={open}
        backdrop="static"
        size={{ L: "40%" }}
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
            <VegaFlex direction="col" gap="size-20">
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
                    value={newTerminal.terminalName}
                    onVegaChange={(e) => {
                      setNewTerminal({
                        type: "change",
                        prop: "terminalName",
                        value: e.detail,
                      });
                    }}
                    validationRules={[NoWhiteSpaceOnlyValidation]}
                    maxLength={50}
                  />
                  <VegaInput
                    id="activationCode"
                    data-vega-form="activationCode"
                    label="Activation Code"
                    value={newTerminal.activationCode}
                    onVegaChange={(e) => {
                      setNewTerminal({
                        type: "change",
                        prop: "activationCode",
                        value: e.detail,
                      });
                    }}
                    hint="Your activation code used to link this interface will appear on your terminal device."
                    required={true}
                    maxLength={4}
                  />
                </VegaGrid>
              </PageCard>
              <VegaFlex justifyContent="end" gap="size-12">
                <VegaButton
                  label="Cancel"
                  variant="secondary"
                  onVegaClick={onClose}
                />
                <VegaButton
                  label="Add Terminal"
                  type="submit"
                  variant="primary"
                  onVegaClick={() => {
                    setModalHeader("New Terminal Status");
                    setModalSubHeader(
                      "View the status of setting up your terminal device."
                    );
                  }}
                />
              </VegaFlex>
            </VegaFlex>
          ) : null}
          {step === 1 ? (
            <>
              {!addFailed ? (
                <ModalCard
                  title="Connecting device..."
                  subTitle="Please stay on this screen while the terminal device is connecting to Virtual Terminal+."
                  icon={<VegaLoadingIndicator size="large" />}
                />
              ) : null}
              {addFailed ? (
                <>
                  <VegaFlex direction="col" gap="size-20">
                    <ModalCard
                      title="Oops! We ran into a snag!"
                      subTitle={join(", ", pluck("message", addFailedMessage))}
                      icon={<FailedCircleX altText="Terminal add failed" />}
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
                            setModalHeader("New Terminal Status");
                            setModalSubHeader(
                              "View the status of setting up your terminal device."
                            );
                          }}
                        />
                      </VegaFlex>
                    </VegaFlex>
                  </VegaFlex>
                </>
              ) : null}
            </>
          ) : null}
        </VegaFlex>
      </VegaModal>
    </VegaForm>
  );
}
