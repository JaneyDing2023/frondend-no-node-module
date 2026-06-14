"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaLoadingIndicator } from "@globalpayments/vega-react";

export default function CustomerDeleteProgress() {
  return (
    <ModalCard
      title="Deleting customer..."
      subTitle="Please stay on this screen while your changes are being saved."
      icon={<VegaLoadingIndicator size="large" />}
    />
  );
}
