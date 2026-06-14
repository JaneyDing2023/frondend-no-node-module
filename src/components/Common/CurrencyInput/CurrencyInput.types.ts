import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type CurrencyInputProps = Partial<
  Omit<JSX.VegaInput, "maskConfig" | "prefixIcon" | "type"> &
    Omit<React.HTMLAttributes<HTMLVegaInputElement>, "style">
> &
  StyleReactProps;
