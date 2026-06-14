import { VegaInput } from "@globalpayments/vega-react";
import { useState } from "react";
import { CurrencyInputProps } from "./CurrencyInput.types";

export default function CurrencyInput(props: CurrencyInputProps) {
  const [currencyValue, setCurrencyValue] = useState(
    props.value ? parseFloat(props.value).toFixed(2) : undefined
  );

  return (
    <VegaInput
      min={0.01}
      {...props}
      onVegaChange={(e) => {
        setCurrencyValue(e.detail);
        props.onVegaChange?.(e);
      }}
      value={currencyValue}
      prefixIcon="far fa-dollar-sign"
      maskConfig={[
        {
          type: "number",
          options: {
            precision: 2,
          },
        },
        {
          type: "custom-formatter",
          formatter: (value: string) => {
            const num = parseFloat(value);
            return isNaN(num) ? "" : num.toFixed(2);
          },
          trigger: "blur",
          overrideValue: true,
          resetCaretPosition: true,
        },
      ]}
      inputmode="numeric"
      type="number"
    />
  );
}
