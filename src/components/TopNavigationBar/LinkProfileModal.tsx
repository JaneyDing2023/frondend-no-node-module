import { VegaModal } from "@globalpayments/vega-react";
import { useState } from "react";
import ProgressTracker from "../ProgressTracker/ProgressTracker";
import {
  SetHeaderDispatcher,
  SetStepDispatcher,
  SetSubHeaderDispatcher,
} from "../ProgressTracker/ProgressTracker.types";
import LinkProfileContent from "./LinkProfileContent";

const steps = ["Account Details", "Link Account"];

export default function LinkProfileModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const [showCloseButton, setShowCloseButton] = useState(true);

  return (
    <VegaModal
      open={open}
      showCloseButton={showCloseButton}
      handleClose={() => {
        setOpen(false);
        return true;
      }}
    >
      <div slot="modal-title"></div>
      <ProgressTracker
        contentSlot={(
          step: number,
          setStep: SetStepDispatcher,
          setAllStepsComplete: VoidFunction,
          setHeader: SetHeaderDispatcher,
          setSubHeader: SetSubHeaderDispatcher
        ) => (
          <LinkProfileContent
            step={step}
            setStep={setStep}
            setAllComplete={setAllStepsComplete}
            setHeader={setHeader}
            setSubHeader={setSubHeader}
            setShowCloseButton={setShowCloseButton}
            onCancel={() => setOpen(false)}
          />
        )}
        headerSlot={(children) => <div slot="modal-title">{children}</div>}
        steps={steps}
      />
    </VegaModal>
  );
}
