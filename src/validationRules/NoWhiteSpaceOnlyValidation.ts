import { FormFieldStatusMeta } from "@globalpayments/vega";

export const NoWhiteSpaceOnlyValidation = {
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

  evaluate: (input: string) => {
    let validationMessage = "";
    const isValid = input.trim().length !== 0;
    if (!isValid) {
      validationMessage = "White space only is not a valid input";
    }
    return {
      isValid,
      message: isValid ? "" : validationMessage,
    };
  },
};
