import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type BoxedIconProps = Partial<
  Omit<JSX.VegaBox, "corners" | "padding" | "margin"> &
    Omit<React.HTMLAttributes<HTMLVegaBoxElement>, "style">
> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaBoxElement> &
  Partial<
    Omit<JSX.VegaIcon, "size"> &
      Omit<React.HTMLAttributes<HTMLVegaIconElement>, "style">
  > &
  StyleReactProps &
  React.RefAttributes<HTMLVegaIconElement>;
