import { ResponsiveType, TypographyTokenType } from "@globalpayments/vega";

export interface ContentPageProps {
  header: string;
  subHeader: string;
  variant?: ResponsiveType<TypographyTokenType>;
  buttonToolTip?: string;
  onBackClick?: VoidFunction;
  children?: React.ReactNode | React.ReactNode[];
}
