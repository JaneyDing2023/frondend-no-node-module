"use client";

import { VegaFont } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function SearchResultCardTitle({
  children,
}: {
  children: ReactNode;
}) {
  return <VegaFont variant="font-field-label-em">{children}</VegaFont>;
}
