"use client";

import { VegaModal } from "@globalpayments/vega-react";
import { useState } from "react";
import { VegaModalWrapperProps } from "./VegaModalWrapper.types";

export default function VegaModalWrapper(props: VegaModalWrapperProps) {
  const [open, setOpen] = useState(true);
  const handleClose = () => {
    setOpen(false);

    if (props.onClose) {
      props.onClose();
    }
  };

  const handleFinished = () => {
    setOpen(false);
  };

  return (
    <VegaModal
      {...props}
      backdrop="static"
      open={open}
      handleClose={() => {
        handleClose();
        return true;
      }}
    >
      {props.contentSlot && props.contentSlot(handleClose, handleFinished)}
    </VegaModal>
  );
}
