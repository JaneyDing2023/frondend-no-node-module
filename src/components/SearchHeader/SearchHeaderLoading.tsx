import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import { ReactNode } from "react";
import PageHeader from "../Common/PageHeader";

export default function SearchHeaderLoading({
  title,
  subTitle,
  newButtonSlot,
}: {
  title: string;
  subTitle: string;
  newButtonSlot?: ReactNode;
}) {
  return (
    <VegaFlex gap="size-24" direction="col">
      <VegaFlex
        gap="size-16"
        justifyContent="space-between"
        alignItems="center"
      >
        <PageHeader
          textPrimary={title}
          textSecondary={subTitle}
          variant="font-h5"
        />
        {newButtonSlot}
      </VegaFlex>
      <VegaFlex gap="size-16" direction="col">
        <VegaCard
          backgroundColor="bg-page"
          padding={{
            top: "size-16",
            bottom: "size-16",
            left: "size-24",
            right: "size-24",
          }}
        >
          <VegaFlex gap="size-16" alignItems="center">
            <VegaSkeleton
              animated={true}
              height="50px"
              type="image"
              width="100%"
            />
            <VegaSkeleton
              animated={true}
              height="32px"
              type="ellipse"
              width="32px"
            />
          </VegaFlex>
        </VegaCard>
      </VegaFlex>
    </VegaFlex>
  );
}
