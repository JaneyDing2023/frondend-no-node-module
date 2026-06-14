import { VegaBox, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function PaymentMethodInfoLoading() {
  return (
    <>
      <VegaFlex direction="row" gap="size-16">
        <VegaSkeleton animated width="size-24" height="size-20" />
        <VegaSkeleton animated width="size-112" height="size-16" />
      </VegaFlex>
      <VegaBox padding={{ left: "size-40" }}>
        <VegaSkeleton animated width="size-112" height="size-16" />
      </VegaBox>
    </>
  );
}
