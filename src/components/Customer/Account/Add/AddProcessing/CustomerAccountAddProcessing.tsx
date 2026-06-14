"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaLoadingIndicator } from "@globalpayments/vega-react";

export default function CustomerAccountAddProcessing() {
  return (
    <ModalCard
      title="Adding Payment Method..."
      subTitle="Please stay on this screen while your changes are being saved."
      icon={<VegaLoadingIndicator size="large" />}
    />
  );
}
