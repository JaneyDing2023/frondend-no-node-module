"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";
import { useFormatter } from "next-intl";
import { multiply } from "ramda";

export default function BillUploadProgress({
  progress,
  onCancel,
}: {
  progress: number;
  onCancel: VoidFunction;
}) {
  const formatter = useFormatter();

  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Uploading file..."
        subTitle="Please stay on this screen while your file is being uploaded."
        icon={
          <VegaLoadingIndicator
            size="large"
            mode="determinate"
            percent={multiply(100, progress ?? 0)}
            hint={formatter.number(progress, {
              style: "percent",
            })}
          />
        }
      />
      <VegaFlex justifyContent="end" gap="size-8">
        <VegaButton
          label="Cancel"
          variant="secondary"
          onVegaClick={onCancel}
          icon="fa-solid fa-chevron-left"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
