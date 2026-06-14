import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function BillDisplayLoading() {
  return (
    <VegaFlex direction="col" gap="size-16">
      <VegaFlex direction="row" justifyContent="space-between">
        <VegaFlex direction="col" gap="size-12">
          <VegaFlex gap="size-12" direction="row" alignItems="center">
            <VegaSkeleton type="ellipse" height="25px" width="75px" />
            <VegaSkeleton />
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaFlex gap="size-8">
              <VegaSkeleton type="image" height="15px" width="15px" />
              <VegaSkeleton />
            </VegaFlex>
            <VegaFlex gap="size-8">
              <VegaSkeleton type="image" height="15px" width="15px" />
              <VegaSkeleton />
            </VegaFlex>
          </VegaFlex>
        </VegaFlex>
      </VegaFlex>
      <VegaCard
        padding={{ x: "size-20", y: "size-12" }}
        backgroundColor="bg-primary"
        variant="border"
      >
        <VegaFlex direction="row" justifyContent="space-between">
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton />
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton />
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
      <VegaCard
        padding={{ x: "size-20", y: "size-12" }}
        backgroundColor="bg-primary"
        variant="border"
      >
        <VegaSkeleton />
        <VegaFlex direction="col" gap="size-20" margin={{ top: "size-8" }}>
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton />
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton />
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton />
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton />
          </VegaFlex>
          <VegaFlex gap="size-8">
            <VegaSkeleton />
            <VegaSkeleton type="image" height="15px" width="15px" />
            <VegaSkeleton />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
    </VegaFlex>
  );
}
