"use client";

import { useRouter } from "@/i18n/navigation";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";

export default function NotFoundPage({
  message,
  onClose,
}: {
  message: string;
  onClose?: VoidFunction;
}) {
  const { back } = useRouter();

  return (
    <VegaFlex gap="size-16" direction="col">
      <VegaCard padding="size-48" variant="border">
        <VegaFlex gap="size-16" direction="col" alignItems="center">
          <VegaFont variant="font-h2" color="text-primary" as="h2">
            {message}
          </VegaFont>
          <VegaIcon
            color="text-accent9-primary"
            icon="fa-solid fa-triangle-exclamation"
            size="size-48"
          />
        </VegaFlex>
      </VegaCard>
      <VegaFlex justifyContent="end">
        <VegaButton
          label="Back"
          variant="primary"
          onVegaClick={
            onClose
              ? onClose
              : () => {
                  back();
                }
          }
        />
      </VegaFlex>
    </VegaFlex>
  );
}
