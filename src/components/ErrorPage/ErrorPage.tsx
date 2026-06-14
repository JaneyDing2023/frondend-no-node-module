"use client";

import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";

export default function ErrorPage({
  message,
  title,
}: {
  message: string;
  title?: string;
}) {
  return (
    <VegaCard padding="size-48" variant="border">
      <VegaFlex gap="size-16" direction="col" alignItems="center">
        {title ? <VegaFont variant="font-h4">{title}</VegaFont> : null}
        <VegaFont variant="font-h6" color="text-primary">
          {message}
        </VegaFont>
        <VegaIcon
          color="text-error"
          icon="fa-solid fa-circle-exclamation"
          size="size-48"
        />
      </VegaFlex>
    </VegaCard>
  );
}
