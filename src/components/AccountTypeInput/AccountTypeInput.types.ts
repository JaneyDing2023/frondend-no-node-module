import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type AccountTypeInputProps = Partial<
  Omit<
    JSX.VegaInputSelect,
    "autoValidation" | "placeholder" | "source" | "vegaDropdownProps"
  > &
    Omit<React.HTMLAttributes<HTMLVegaInputSelectElement>, "style">
> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaInputSelectElement> & {
    onlyAllowChecking: boolean;
  };
