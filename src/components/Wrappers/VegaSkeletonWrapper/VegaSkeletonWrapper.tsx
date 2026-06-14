"use client";

import { VegaSkeleton } from "@globalpayments/vega-react";
import { VegaSkeletonWrapperProps } from "./VegaSkeletonWrapper.types";

export default function VegaSkeletonWrapper(props: VegaSkeletonWrapperProps) {
  return <VegaSkeleton {...props} />;
}
