"use client";

import { FormFieldStatusMeta, SelectSourceItem } from "@globalpayments/vega";
import { VegaInput, VegaInputSelect } from "@globalpayments/vega-react";
import { BillTypeIdentifierProps } from "./BillTypeIdentifier.types";

export function BillTypeIdentifier(props: BillTypeIdentifierProps) {
  const getIdentifierOptions = (): SelectSourceItem[] => {
    return (
      props.identifier.selectionList?.split("|").map((item: string) => {
        return {
          id: item,
          displayName: item,
        };
      }) ?? []
    );
  };

  const stringShouldMatchRegex = {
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
      if (props.identifier.regex.length > 0) {
        const regex = new RegExp(props.identifier.regex);
        isValid = !input || regex.test(input);
      }
      return {
        isValid,
        message: isValid ? "" : "Invalid input.",
      };
    },
  };

  if (props.identifier.isDropdown) {
    return (
      <VegaInputSelect
        autoValidation={props.autoValidation}
        data-vega-form={props.vegaFormId}
        disabled={props.disabled}
        hint={props.hint}
        id={props.identifier.label.trim()}
        label={props.identifier.label}
        isValid={props.isValid}
        onVegaChange={(e) => props.onVegaChange(e.detail as string)}
        placeholder={props.placeholder}
        prefixIcon={props.prefixIcon}
        required={props.identifier.isRequired}
        source={getIdentifierOptions()}
        value={props.value}
        vegaDropdownProps={{
          searchable: false,
        }}
      />
    );
  } else {
    const { onVegaChange, ...rest } = props;

    return (
      <VegaInput
        {...rest}
        data-vega-form={props.vegaFormId}
        id={props.identifier.label.trim()}
        label={props.identifier.label}
        maxLength={50}
        onVegaChange={(e) => onVegaChange(e.detail)}
        required={props.identifier.isRequired}
        validationRules={[stringShouldMatchRegex]}
      />
    );
  }
}
