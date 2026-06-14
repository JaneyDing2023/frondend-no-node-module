import { IAmountIdentifier } from "@/types/billTypes/IAmountIdentifier";
import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type AmountIdentifierProps = Partial<
  Omit<
    JSX.VegaInput,
    | "data-vega-form"
    | "id"
    | "label"
    | "prefixIcon"
    | "required"
    | "type"
    | "validationRules"
    | "onVegaChange"
  > &
    Omit<React.HTMLAttributes<HTMLVegaInputElement>, "style">
> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaInputElement> & {
    customValue: string;
    identifier: IAmountIdentifier;
    minAmount?: number;
    maxAmount?: number;
    vegaFormId: string;
    onVegaChange: (value: string) => void;
    onCustomAmountVegaChange: (value: string) => void;
  };
