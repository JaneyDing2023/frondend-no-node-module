import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type VegaFlexWrapperProps = JSX.VegaFlex &
  Omit<React.HTMLAttributes<HTMLVegaFlexElement>, "style"> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaFlexElement>;
