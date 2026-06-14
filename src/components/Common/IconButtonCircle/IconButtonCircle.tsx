"use client";

import { VegaButtonCircle } from "@globalpayments/vega-react";
import { IconButtonCircleProps } from "./IconButtonCircle.types";

export default function IconButtonCircle(props: IconButtonCircleProps) {
  return (
    <VegaButtonCircle
      {...props}
      iconColor={props.iconColor || "text-link"}
      tooltip={{ disableInteractive: true }}
      variant="icon-only"
      size="small"
    />
  );
}
