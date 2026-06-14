"use client";

import { FormFieldStatusMeta, SelectSourceItem } from "@globalpayments/vega";
import { VegaInputSelect } from "@globalpayments/vega-react";
import { useFormatter } from "next-intl";
import { useState } from "react";
import CurrencyInput from "../Common/CurrencyInput/CurrencyInput";
import { AmountIdentifierProps } from "./AmountIdentifier.types";

export function AmountIdentifier(props: AmountIdentifierProps) {
  const [isCustomAmount, setIsCustomAmount] = useState<boolean>(
    props.value !== "" && isNaN(Number(props.value?.trim()))
  );

  const format = useFormatter();

  const getIdentifierOptions = (): SelectSourceItem[] => {
    return (
      props.identifier.dropdownList?.split("|").map((item: string) => {
        return {
          id: item,
          displayName: item,
        };
      }) ?? []
    );
  };

  const valueShouldBeEqualOrGreaterThan = {
    canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
      return typeof input === "string" && !status.disabled && status.visible;
    },

    shouldShowError(
      status: FormFieldStatusMeta,
      statusChanged: (keyof FormFieldStatusMeta)[]
    ): boolean {
      return (
        !status.disabled &&
        status.visible &&
        statusChanged.includes("modified") &&
        (status.touched || status.modified)
      );
    },

    evaluate: async (input: string) => {
      let isValid = true;

      if (props.minAmount && Number(input)) {
        isValid = !input || Number(input) >= props.minAmount;
      }

      return {
        isValid,
        message: isValid
          ? ""
          : `The amount should be greater than or equal to ${format.number(
              props.minAmount || 0,
              { style: "currency", currency: "USD" }
            )}`,
      };
    },
  };

  const valueShouldBeEqualOrLessThan = {
    canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
      return typeof input === "string" && !status.disabled && status.visible;
    },

    shouldShowError(
      status: FormFieldStatusMeta,
      statusChanged: (keyof FormFieldStatusMeta)[]
    ): boolean {
      return (
        !status.disabled &&
        status.visible &&
        statusChanged.includes("modified") &&
        (status.touched || status.modified)
      );
    },

    evaluate: async (input: string) => {
      let isValid = true;

      if (props.maxAmount && Number(input)) {
        isValid = !input || Number(input) <= props.maxAmount;
      }

      return {
        isValid,
        message: isValid
          ? ""
          : `The amount should be less than or equal to ${format.number(
              props.maxAmount || 0,
              { style: "currency", currency: "USD" }
            )}`,
      };
    },
  };

  if (props.identifier.isDropdown) {
    const {
      autoValidation,
      customValue,
      disabled,
      hint,
      isValid,
      onVegaChange,
      placeholder,
      value,
      ...rest
    } = props;

    return (
      <>
        <VegaInputSelect
          autoValidation={autoValidation}
          data-vega-form={props.vegaFormId}
          disabled={disabled}
          hint={hint}
          id={props.identifier.label.trim()}
          label={props.identifier.label}
          isValid={isValid}
          onVegaChange={(e) => {
            const isNotNumeric = isNaN(Number(e.detail.toString().trim()));

            setIsCustomAmount(isNotNumeric);
            onVegaChange(e.detail as string);
          }}
          placeholder={placeholder}
          prefixIcon="far fa-dollar-sign"
          required={props.identifier.isRequired}
          source={getIdentifierOptions()}
          validationRules={[
            valueShouldBeEqualOrGreaterThan,
            valueShouldBeEqualOrLessThan,
          ]}
          value={value}
          vegaDropdownProps={{
            searchable: false,
          }}
        />

        {isCustomAmount ? (
          <CurrencyInput
            {...rest}
            maxLength={10}
            data-vega-form="customAmount"
            id="customAmount"
            label="Custom Amount"
            onVegaChange={(e) => props.onCustomAmountVegaChange(e.detail)}
            required={props.identifier.isRequired}
            validationRules={[
              valueShouldBeEqualOrGreaterThan,
              valueShouldBeEqualOrLessThan,
            ]}
            value={isNaN(Number(customValue)) ? "" : props.customValue}
          />
        ) : null}
      </>
    );
  } else {
    return (
      <CurrencyInput
        {...props}
        maxLength={10}
        data-vega-form={props.vegaFormId}
        id={props.identifier.label.trim()}
        label={props.identifier.label}
        min={0.01}
        onVegaChange={(e) => props.onVegaChange(e.detail)}
        required={props.identifier.isRequired}
        validationRules={[
          valueShouldBeEqualOrGreaterThan,
          valueShouldBeEqualOrLessThan,
        ]}
      />
    );
  }
}
