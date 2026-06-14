import { JSX, ResponsiveType, TypographyTokenType } from "@globalpayments/vega";

export type PageCardProps = Partial<JSX.VegaCard> & {
  header: string | React.ReactNode;
  subHeader?: string;
  headerVariant?: ResponsiveType<TypographyTokenType>;
  subHeaderVariant?: ResponsiveType<TypographyTokenType>;
  children: React.ReactNode | React.ReactNode[];
};
