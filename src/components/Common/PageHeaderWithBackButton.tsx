import { ResponsiveType, TypographyTokenType } from "@globalpayments/vega";
import { VegaButtonCircle, VegaFlex } from "@globalpayments/vega-react";
import PageHeader from "./PageHeader";

export default function PageHeaderWithBackButton({
  textPrimary,
  textSecondary,
  variant,
  buttonToolTip,
  onClick,
}: {
  textPrimary: string;
  textSecondary: string;
  variant?: ResponsiveType<TypographyTokenType>;
  buttonToolTip?: string;
  onClick: VoidFunction;
}) {
  return (
    <VegaFlex gap="size-12" alignItems="center">
      <VegaButtonCircle
        title={buttonToolTip ?? ""}
        variant="secondary"
        icon="fa-regular fa-arrow-left"
        onVegaClick={onClick}
      />
      <PageHeader
        textPrimary={textPrimary}
        textSecondary={textSecondary}
        variant={variant}
      />
    </VegaFlex>
  );
}
