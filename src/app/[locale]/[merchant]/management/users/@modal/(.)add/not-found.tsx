"use client";

import NotFoundPage from "@/components/NotFoundPage/NotFoundPage";
import { useRouter } from "@/i18n/navigation";
import { VegaModal } from "@globalpayments/vega-react";
import { useState } from "react";

export default function UserNotFound() {
  const [open, setOpen] = useState(false);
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
      <NotFoundPage
        message="User could not be found."
        onClose={() => {
          setOpen(false);
          back();
        }}
      />
    </VegaModal>
  );
}
