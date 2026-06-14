"use client";

import { VegaBox, VegaFlex, VegaIcon } from "@globalpayments/vega-react";
import { BoxedIconProps } from "./BoxedIcon.type";

export default function BoxedIcon(props: BoxedIconProps) {
  const { icon, color, ...rest } = props;

  return (
    <VegaBox
      {...rest}
      corners="rounded-16"
      padding="size-20"
      margin="size-8"
      width="32px"
    >
      <VegaFlex justifyContent="center" alignItems="center">
        <VegaIcon
          size="size-32"
          icon={icon}
          color={color || "text-white"}
        ></VegaIcon>
      </VegaFlex>
    </VegaBox>
  );
}
