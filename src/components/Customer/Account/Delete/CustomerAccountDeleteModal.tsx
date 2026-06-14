"use client";

import { useRouter } from "@/i18n/navigation";
import { VegaModal } from "@globalpayments/vega-react";
import { useState } from "react";
import CustomerAccountDeleteContent from "./CustomerAccountDeleteContent";

export default function CustomerAccountDeleteModal() {
  const [open, setOpen] = useState(true);
  const { back } = useRouter();

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        setOpen(false);
        back();
        return true;
      }}
    >
      <CustomerAccountDeleteContent
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onClose={() => {
          setOpen(false);
          back();
        }}
        onExit={() => {
          setOpen(false);
          back();
          back();
        }}
      />
    </VegaModal>
  );
}
