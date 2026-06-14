import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type RoutingNumberInputProps = Partial<
  Omit<
    JSX.VegaInput,
    | "id"
    | "data-vega-form"
    | "label"
    | "prefixIcon"
    | "maxLength"
    | "minLength"
    | "maskConfig"
  > &
    Omit<React.HTMLAttributes<HTMLVegaInputElement>, "style">
> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaInputElement> & {
    accountType: string;
    innerRef?: React.Ref<HTMLVegaInputElement>;
  };
