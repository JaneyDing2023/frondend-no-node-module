import { VegaCard, VegaFlex, VegaFont } from "@globalpayments/vega-react";
import { ComponentProps, ReactNode } from "react";

export default function EmptyStateCard({
  title,
  subTitle,
  icon,
  variant,
}: {
  title: string;
  subTitle?: string;
  icon?: ReactNode;
  variant?: ComponentProps<typeof VegaCard>["variant"];
}) {
  return (
    <VegaCard variant={variant} padding={{ x: "size-20", y: "size-24" }}>
      <VegaFlex direction="col" alignItems="center" gap="size-16">
        {icon}
        <VegaFlex direction="col" alignItems="center">
          <VegaFont variant="font-h6">{title}</VegaFont>
          {subTitle ? (
            <VegaFont variant="font-field-value" color="text-secondary">
              {subTitle}
            </VegaFont>
          ) : null}
        </VegaFlex>
      </VegaFlex>
    </VegaCard>
  );
}
