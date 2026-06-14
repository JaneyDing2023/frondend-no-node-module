import PageCard from "@/components/Page/PageCard";
import { ITransactionPayor } from "@/types/Transaction.types";
import {
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaIcon,
} from "@globalpayments/vega-react";
import { useRef } from "react";

export default function PayorCard({ payor }: { payor?: ITransactionPayor }) {
  const cityStatePostal = useRef<string | null>(null);

  if (cityStatePostal.current === null) {
    cityStatePostal.current = [
      [payor?.city, payor?.state].filter((x) => x).join(", "),
      payor?.postalCode,
    ]
      .filter((x) => x)
      .join(" ");
  }

  return (
    <PageCard
      variant="border"
      header="Customer Contact and Address"
      headerVariant="font-h6"
    >
      <VegaGrid column={2}>
        <VegaFlex direction="col" gap="size-8">
          <VegaFlex gap="size-8" alignItems="center">
            <VegaIcon icon="fa-regular fa-user"></VegaIcon>
            <VegaFont variant="font-field-value">
              {[payor?.firstName, payor?.lastName].filter((x) => x).join(" ") ||
                "N/A"}
            </VegaFont>
          </VegaFlex>
          <VegaFlex gap="size-8" alignItems="center">
            <VegaIcon icon="fa-regular fa-phone"></VegaIcon>
            <VegaFont variant="font-field-value">
              {payor?.phoneNumber || "N/A"}
            </VegaFont>
          </VegaFlex>
          <VegaFlex gap="size-8" alignItems="center">
            <VegaIcon icon="fa-regular fa-envelope"></VegaIcon>
            <VegaFont variant="font-field-value">
              {payor?.emailAddress || "N/A"}
            </VegaFont>
          </VegaFlex>
        </VegaFlex>
        <VegaFlex direction="col">
          <VegaFlex gap="size-8" alignItems="baseline">
            <VegaIcon icon="fa-regular fa-house"></VegaIcon>
            <VegaFlex direction="col">
              <VegaFont variant="font-field-value">
                {payor?.address || "N/A"}
              </VegaFont>
              <VegaFont variant="font-field-value">
                {cityStatePostal.current || "N/A"}
              </VegaFont>
              <VegaFont variant="font-field-value">
                {payor?.country || "N/A"}
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
        </VegaFlex>
      </VegaGrid>
    </PageCard>
  );
}
