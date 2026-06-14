"use client";

import { VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function SchedulePaymentLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaSkeleton animated={true} height="140px" type="image" width="100%" />
      <VegaSkeleton animated={true} height="140px" type="image" width="100%" />
      <VegaSkeleton animated={true} height="140px" type="image" width="100%" />
      <VegaSkeleton animated={true} height="140px" type="image" width="100%" />
      <VegaSkeleton animated={true} height="140px" type="image" width="100%" />
    </VegaFlex>
  );
}
