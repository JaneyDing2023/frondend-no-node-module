import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type VegaFontWrapperProps = JSX.VegaFont &
  Omit<React.HTMLAttributes<HTMLVegaFontElement>, "style"> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaFontElement>;
