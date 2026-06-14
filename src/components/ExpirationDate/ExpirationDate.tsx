"use client";

import { FormFieldStatusMeta, JSX } from "@globalpayments/vega";
import { VegaInput } from "@globalpayments/vega-react";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

const ExpirationDateRule = {
  canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
    return typeof input === "string" && !status.disabled && status.visible;
  },

  shouldShowError(status: FormFieldStatusMeta): boolean {
    return (
      !status.disabled && status.visible && (status.touched || status.modified)
    );
  },

  evaluate: (input: string) => {
    const [month = "0", year = "0"] = input.split("/");
    const inputMonth = Number(month);
    const inputYear = Number(year);
    let validationMessage = "";

    const isMonthValid = inputMonth >= 1 && inputMonth <= 12;
    if (!isMonthValid) {
      validationMessage = "Invalid month";
    }

    const thisYear = new Date().getFullYear();
    const isYearValid = inputYear >= thisYear;
    const isValid = isMonthValid && isYearValid;

    if (!isYearValid) {
      validationMessage += " Invalid year";
    }

    return {
      isValid,
      message: isValid ? "" : validationMessage + " provided",
    };
  },
};

export default function ExpirationDate(
  props: Partial<
    Omit<
      JSX.VegaInput,
      | "placeholder"
      | "maxLength"
      | "minLength"
      | "validationRules"
      | "maskConfig"
    > &
      Omit<React.HTMLAttributes<HTMLVegaInputElement>, "style">
  > &
    StyleReactProps &
    React.RefAttributes<HTMLVegaInputElement>
) {
  return (
    <VegaInput
      {...props}
      placeholder="MM/YYYY"
      maxLength={7}
      validationRules={[ExpirationDateRule]}
      maskConfig={{
        type: "custom",
        options: {
          mask: "99/9999",
          slot: "9",
          accept: /\d/,
          allowNegative: false,
        },
      }}
    />
  );
}
