import { IIdentifier } from "@/types/billTypes/IIdentifier";
import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type BillTypeIdentifierProps = Partial<
  Omit<
    JSX.VegaInput,
    | "data-vega-form"
    | "id"
    | "label"
    | "required"
    | "maxLength"
    | "validationRules"
    | "onVegaChange"
  > &
    Omit<React.HTMLAttributes<HTMLVegaInputElement>, "style">
> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaInputElement> & {
    identifier: IIdentifier;
    vegaFormId: string;
    onVegaChange: (value: string) => void;
  };
