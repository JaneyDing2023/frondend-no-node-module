"use client";

import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaFont,
} from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function ModalCard({
  title,
  subTitle,
  footer,
  icon,
}: {
  title: string;
  subTitle?: string;
  footer?: string;
  icon?: ReactNode;
  titleAlignment?: string;
  subTitleAlignment?: string;
}) {
  return (
    <VegaCard
      variant="border"
      padding={{
        left: "size-24",
        right: "size-24",
        top: "0",
        bottom: "size-24",
      }}
    >
      <VegaFlex alignItems="center" direction="col">
        <VegaBox
          padding={{
            left: "size-24",
            right: "size-24",
            top: "size-48",
            bottom: "size-48",
          }}
        >
          <VegaFlex gap="size-16" direction="col" alignItems="center">
            <VegaFont variant="font-h2" textAlign="center">
              {title}
            </VegaFont>
            {subTitle ? (
              <VegaFont
                variant="font-p2-short"
                color="text-secondary"
                textAlign="center"
              >
                {subTitle}
              </VegaFont>
            ) : null}
            {icon}
          </VegaFlex>
        </VegaBox>
        {footer ? (
          <VegaFont variant="font-p2-short" color="text-secondary">
            {footer}
          </VegaFont>
        ) : null}
      </VegaFlex>
    </VegaCard>
  );
}
