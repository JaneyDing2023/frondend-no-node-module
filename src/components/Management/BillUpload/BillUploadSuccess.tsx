"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";

export default function BillUploadSuccess({
  onDone,
}: {
  onDone: VoidFunction;
}) {
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Successful!"
        subTitle="Your bill file has been uploaded. You will receive updates about file processing and an email when processing is complete."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-8">
        <VegaButton label="Close" variant="primary" onVegaClick={onDone} />
      </VegaFlex>
    </VegaFlex>
  );
}
