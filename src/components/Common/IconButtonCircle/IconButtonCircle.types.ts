import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type IconButtonCircleProps = Partial<
  Omit<JSX.VegaButtonCircle, "size" | "tooltip" | "variant"> &
    Omit<React.HTMLAttributes<HTMLVegaButtonCircleElement>, "style">
> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaButtonCircleElement>;
