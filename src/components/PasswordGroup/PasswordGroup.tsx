"use client";

import { FormFieldStatusMeta, VegaInputCustomEvent } from "@globalpayments/vega";
import { VegaBox, VegaInput } from "@globalpayments/vega-react";
import { isEmpty } from "ramda";
import { useRef } from "react";

export default function PasswordGroup({
  required,
  password,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
}: {
  required: boolean;
  password?: string;
  confirmPassword?: string;
  onPasswordChange?: (value: string) => void;
  onConfirmPasswordChange?: (value: string) => void;
}) {
  const passwordInputRef = useRef<HTMLVegaInputElement>(null);
  const confirmPasswordInputRef = useRef<HTMLVegaInputElement>(null);

  const handlePasswordChanged = (e: VegaInputCustomEvent<string>) => {
    if (onPasswordChange) {
      onPasswordChange(e.detail);
    }
  };

  const handleConfirmPasswordChanged = (e: VegaInputCustomEvent<string>) => {
    if (onConfirmPasswordChange) {
      onConfirmPasswordChange(e.detail);
    }
  };

  const valueShouldMatch = {
    canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
      return typeof input === "string" && !status.disabled && status.visible;
    },

    shouldShowError(status: FormFieldStatusMeta): boolean {
      return !status.disabled && (status.touched || status.modified);
    },

    evaluate: (input: string) => {
      const isValid = passwordInputRef.current?.value === input;

      return {
        isValid,
        message: isValid ? "" : "Value must match the value of Password.",
      };
    },
  };

  const valueShouldMeetComplexity = {
    canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
      return typeof input === "string" && !status.disabled && status.visible;
    },

    shouldShowError(status: FormFieldStatusMeta): boolean {
      return !status.disabled && (status.touched || status.modified);
    },

    evaluate: (input: string) => {
      const isValid = isEmpty(input)
        ? true
        : input.length >= 9 &&
          input.length <= 50 &&
          /[A-Z]/.test(input) &&
          /[a-z]/.test(input) &&
          /[0-9]/.test(input) &&
          /[^A-Za-z0-9]/.test(input);

      return {
        isValid,
        message: isValid
          ? ""
          : "Your password must be at least 9 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
      };
    },
  };

  return (
    <>
      <VegaBox gridColumn={1}>
        <VegaInput
          id="password"
          ref={passwordInputRef}
          data-vega-form="password"
          label="Password"
          required={required}
          type="password"
          validationRules={[valueShouldMeetComplexity]}
          value={password ?? ""}
          onVegaChange={handlePasswordChanged}
          maxLength={50}
          prefixIcon="far fa-lock-keyhole"
        />
      </VegaBox>
      <VegaBox gridColumn={2}>
        <VegaInput
          id="confirmPassword"
          ref={confirmPasswordInputRef}
          data-vega-form="confirmPassword"
          label="Confirm Password"
          required={required}
          type="password"
          validationRules={[valueShouldMatch, valueShouldMeetComplexity]}
          value={confirmPassword ?? ""}
          onVegaChange={handleConfirmPasswordChanged}
          maxLength={50}
          prefixIcon="far fa-lock-keyhole"
        />
      </VegaBox>
    </>
  );
}
