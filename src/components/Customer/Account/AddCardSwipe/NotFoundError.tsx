"use client";

import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import { useRouter } from "@/i18n/navigation";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
} from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function NotFoundError({
  renderHeader,
  renderFooter,
}: {
  renderHeader: (fragment: ReactNode) => ReactNode;
  renderFooter: (fragment: ReactNode) => ReactNode;
}) {
  const { back, refresh } = useRouter();

  return (
    <>
      {renderHeader(
        <PageHeader
          textPrimary="Not Found"
          variant="font-h2"
          textSecondary={`
          We were unable to find what you were looking for. You can click
          "Try Again" to try the action again, or click
          "Cancel" to go back to the Customer's dashboard.`}
        />
      )}
      <VegaCard variant="border" padding="size-48">
        <VegaFlex direction="col" gap="size-8" alignItems="center">
          <VegaFont variant="font-h4">Oops! We ran into a snag!</VegaFont>
          <VegaFont variant="font-p2-short" color="text-secondary">
            The customer could not be found.
          </VegaFont>
          <FailedCircleX altText="Customer not found" />
        </VegaFlex>
      </VegaCard>
      {renderFooter(
        <VegaFlex gap="size-8" justifyContent="end">
          <VegaButton label="Cancel" variant="secondary" onVegaClick={back} />
          <VegaButton
            label="Try Again"
            variant="primary"
            icon="fa-solid fa-rotate-right"
            onVegaClick={refresh}
          />
        </VegaFlex>
      )}
    </>
  );
}
