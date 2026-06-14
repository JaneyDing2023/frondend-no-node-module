"use client";

import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import { ReactNode } from "react";
import FailedCircleX from "../images/FailedCircleX";
import ModalCard from "../ModalCard/ModalCard";

export default function ErrorCard({
  headerSlot,
  message,
  onClose,
}: {
  headerSlot?: ReactNode;
  message: string;
  onClose?: VoidFunction;
}) {
  return (
    <>
      {headerSlot}
      <VegaFlex direction="col" gap="size-20">
        <ModalCard
          title="Oops! We ran into a snag!"
          subTitle={message}
          icon={<FailedCircleX altText="Failed" />}
        />
        {onClose ? (
          <VegaFlex justifyContent="end" gap="size-8">
            <VegaButton
              label="Cancel"
              variant="primary"
              onVegaClick={onClose}
            />
          </VegaFlex>
        ) : null}
      </VegaFlex>
    </>
  );
}
