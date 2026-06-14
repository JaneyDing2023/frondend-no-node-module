"use client";

import { VegaFont, VegaIcon } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function SearchResultCardBillCountLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <VegaIcon
        icon="fa-light fa-file-invoice-dollar"
        color="text-secondary"
      ></VegaIcon>
      <VegaFont variant="font-field-label-sm" color="text-secondary">
        {children}
      </VegaFont>
    </>
  );
}
