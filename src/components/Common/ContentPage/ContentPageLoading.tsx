import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import PageHeaderLoading from "../PageHeaderLoading";

export default function ContentPageLoading({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <VegaFlex gap="size-32" direction="col">
      <VegaFlex gap="size-12" alignItems="center">
        <VegaSkeleton width="50px" height="50px" type="ellipse" />
        <PageHeaderLoading />
      </VegaFlex>
      <VegaCard padding="size-32">{children}</VegaCard>
    </VegaFlex>
  );
}
