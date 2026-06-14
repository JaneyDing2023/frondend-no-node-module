"use client";

import { VegaFlex, VegaFont, VegaIcon } from "@globalpayments/vega-react";

export default function ErrorPage({ error }: { error: Error }) {
  return (
    <VegaFlex gap="size-16" direction="col" alignItems="center">
      <VegaFont variant="font-h6" color="text-primary">
        An error has occurred. Please refresh the page to try again. If the
        problem persists, please contact Product Support.
      </VegaFont>
      <VegaFont variant="font-footnote1-short">{error.message}</VegaFont>
      <VegaIcon
        color="text-error"
        icon="fa-solid fa-triangle-exclamation"
        size="size-48"
      />
    </VegaFlex>
  );
}
