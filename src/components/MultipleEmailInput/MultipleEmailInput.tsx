import { FormFieldStatusMeta } from "@globalpayments/vega";
import { VegaInput } from "@globalpayments/vega-react";

export default function MultipleEmailInput({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  const validateEmails = {
    canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
      return !status.disabled && status.visible;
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
      const regex = new RegExp(
        /^(([a-zA-Z0-9_\-.]+)@([a-zA-Z0-9_\-.]+)\.([a-zA-Z]{2,5}){1,25})+(\s*;\s*(([a-zA-Z0-9_\-.]+)@([a-zA-Z0-9_\-.]+)\.([a-zA-Z]{2,5}){1,25})+)*$/i
      );
      isValid = regex.test(input.trim());
      if (input.length === 0) {
        return {
          isValid: false,
          message: "You did not supply an email.",
        };
      }
      return {
        isValid,
        message: isValid
          ? ""
          : "There is an invalid email in your list, please double check your input.",
      };
    },
  };

  return (
    <VegaInput
      label={label}
      value={value || ""}
      maxLength={200}
      data-vega-form="emails"
      validationRules={[validateEmails]}
    />
  );
}
