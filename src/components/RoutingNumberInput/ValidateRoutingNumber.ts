import { FormFieldStatusMeta } from "@globalpayments/vega";

export const validateRoutingNumber = {
  canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
    return typeof input === "string" && !status.disabled && status.visible;
  },

  shouldShowError(status: FormFieldStatusMeta): boolean {
    return !status.disabled && (status.touched || status.modified);
  },

  evaluate: (input: string) => {
    const numbers = Array.from(input).map(Number);

    const checksum =
      3 * (numbers[0] + numbers[3] + numbers[6]) +
      7 * (numbers[1] + numbers[4] + numbers[7]) +
      (numbers[2] + numbers[5] + numbers[8]);

    const isValid = checksum % 10 === 0;

    return {
      isValid,
      message: isValid ? "" : "Value must be a valid routing number.",
    };
  },
};
