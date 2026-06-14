"use client";

import { VegaFlex } from "@globalpayments/vega-react";
import { VegaFlexWrapperProps } from "./VegaFlexWrapper.types";

export default function VegaFontWrapper(props: VegaFlexWrapperProps) {
  const { children, ...rest } = props;

  return <VegaFlex {...rest}>{children}</VegaFlex>;
}
