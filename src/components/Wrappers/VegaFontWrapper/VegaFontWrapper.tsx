"use client";

import { VegaFont } from "@globalpayments/vega-react";
import { VegaFontWrapperProps } from "./VegaFontWrapper.types";

export default function VegaFontWrapper(props: VegaFontWrapperProps) {
  const { children, ...rest } = props;

  return <VegaFont {...rest}>{children}</VegaFont>;
}
