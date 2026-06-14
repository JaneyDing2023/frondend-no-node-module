"use client";

import { useRouter } from "@/i18n/navigation";
import { VegaModal } from "@globalpayments/vega-react";
import { ReactNode } from "react";
import NotFoundError from "./NotFoundError";

export default function NotFoundErrorModal() {
  const { back } = useRouter();

  return (
    <VegaModal
      open={true}
      backdrop="static"
      size={{ XL: "40%", L: "50%" }}
      handleClose={() => {
        back();
        return true;
      }}
    >
      <NotFoundError
        renderHeader={(fragment: ReactNode) => (
          <div slot="modal-title">{fragment}</div>
        )}
        renderFooter={(fragment: ReactNode) => (
          <div slot="modal-footer">{fragment}</div>
        )}
      />
    </VegaModal>
  );
}
