"use client";

import { VegaFlex } from "@globalpayments/vega-react";
import { ReactNode } from "react";
import NotFoundError from "./NotFoundError";

export default function NotFoundErrorPage() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <NotFoundError
        renderHeader={(fragment: ReactNode) => fragment}
        renderFooter={(fragment: ReactNode) => fragment}
      />
    </VegaFlex>
  );
}
