"use client";

import {
  EvaluateResult,
  FormFieldStatusMeta,
  JSX,
  ValidCreditCardNumberRule,
} from "@globalpayments/vega";
import { VegaInputCreditCard } from "@globalpayments/vega-react";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";
import { useRef } from "react";

class CustomRule extends ValidCreditCardNumberRule {
  private isAmexAccepted = true;
  private isDicoverAccepted = true;
  private isMasterCardAccepted = true;
  private isVisaAccepted = true;

  constructor(
    isAmexAccepted: boolean,
    isDicoverAccepted: boolean,
    isMasterCardAccepted: boolean,
    isVisaAccepted: boolean
  ) {
    super();

    this.isAmexAccepted = isAmexAccepted;
    this.isDicoverAccepted = isDicoverAccepted;
    this.isMasterCardAccepted = isMasterCardAccepted;
    this.isVisaAccepted = isVisaAccepted;
  }

  canEvaluate(
    input: unknown,
    status?: FormFieldStatusMeta | undefined
  ): boolean {
    return status?.disabled === false;
  }

  evaluate(input: string): EvaluateResult {
    if (this.isValidAmexCreditCard(input)) {
      return {
        isValid: this.isAmexAccepted,
        message: this.isAmexAccepted
          ? ""
          : "The merchant does not accept American Express.",
      };
    }

    if (this.isValidDiscoverCreditCard(input)) {
      return {
        isValid: this.isDicoverAccepted,
        message: this.isDicoverAccepted
          ? ""
          : "The merchant does not accept Discover.",
      };
    }

    if (this.isValidMasterCardCreditCard(input)) {
      return {
        isValid: this.isMasterCardAccepted,
        message: this.isMasterCardAccepted
          ? ""
          : "The merchant does not accept Mastercard.",
      };
    }

    if (this.isValidVisaCreditCard(input)) {
      return {
        isValid: this.isVisaAccepted,
        message: this.isVisaAccepted
          ? ""
          : "The merchant does not accept VISA.",
      };
    }

    return {
      isValid: true,
      message: "",
    };
  }
}
export default function CreditCardInput(
  props: Partial<
    Omit<JSX.VegaInputCreditCard, "placeholder" | "validationRules"> &
      Omit<React.HTMLAttributes<HTMLVegaInputCreditCardElement>, "style">
  > &
    StyleReactProps &
    React.RefAttributes<HTMLVegaInputCreditCardElement> & {
      americanExpressIsAccepted: boolean;
      discoverIsAccepted: boolean;
      masterCardIsAccepted: boolean;
      visaIsAccepted: boolean;
    }
) {
  const creditCardRule = useRef([
    new CustomRule(
      props.americanExpressIsAccepted,
      props.discoverIsAccepted,
      props.masterCardIsAccepted,
      props.visaIsAccepted
    ),
  ]);

  return (
    <VegaInputCreditCard
      {...props}
      placeholder="0000-0000-0000-0000"
      validationRules={creditCardRule.current}
    />
  );
}
