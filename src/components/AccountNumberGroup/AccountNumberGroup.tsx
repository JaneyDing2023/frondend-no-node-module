"use client";

import { AccountType } from "@/types/enums/AccountType";
import { FormFieldStatusMeta, VegaInputCustomEvent } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButtonCircle,
  VegaInput,
  VegaPopover,
} from "@globalpayments/vega-react";
import { concat, join, repeat } from "ramda";
import { useRef, useState } from "react";
import SampleCheck from "../images/SampleCheck";
import SampleCheckBusiness from "../images/SampleCheckBusiness";

const formatMask = (
  maskLength: number,
  maskChar: string,
  slotChar: string = "",
  suffixLength: number = 0
) => {
  return join(
    "",
    concat(repeat(maskChar, maskLength), repeat(slotChar, suffixLength))
  );
};

const getMask = (inputValue: string, slotChar: string, maskChar: string) => {
  if (inputValue.length <= 5) {
    return formatMask(inputValue.length, maskChar);
  } else if (inputValue.length === 6) {
    return formatMask(inputValue.length - 2, maskChar, slotChar, 2);
  } else {
    return formatMask(inputValue.length - 4, maskChar, slotChar, 4);
  }
};

export default function AccountNumberGroup({
  accountNumber,
  accountType,
  confirmAccountNumber,
  onAccountNumberChange,
  onConfirmAccountNumberChange,
}: {
  accountNumber?: string;
  accountType: string;
  confirmAccountNumber?: string;
  onAccountNumberChange?: (value: string) => void;
  onConfirmAccountNumberChange?: (value: string) => void;
}) {
  const [accountMask, setAccountMask] = useState(() => {
    const mask = accountNumber
      ? getMask(accountNumber, "9", "X")
      : "XXXXXXXXXXXXX9999";

    return mask;
  });
  const [confirmAccountMask, setConfirmAccountMask] = useState(() => {
    const mask = confirmAccountNumber
      ? getMask(confirmAccountNumber, "9", "X")
      : "XXXXXXXXXXXXX9999";

    return mask;
  });
  const accountNumberInputRef = useRef<HTMLVegaInputElement>(null);
  const confirmAccountNumberInputRef = useRef<HTMLVegaInputElement>(null);

  const handleAccountNumberChanged = (e: VegaInputCustomEvent<string>) => {
    const mask = getMask(accountNumberInputRef.current?.value || "", "9", "X");
    setAccountMask(mask);

    if (onAccountNumberChange) {
      onAccountNumberChange(e.detail);
    }
  };

  const handleConfirmAccountChanged = (e: VegaInputCustomEvent<string>) => {
    const mask = getMask(
      confirmAccountNumberInputRef.current?.value || "",
      "9",
      "X"
    );
    setConfirmAccountMask(mask);

    if (onConfirmAccountNumberChange) {
      onConfirmAccountNumberChange(e.detail);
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
      const isValid = accountNumberInputRef.current?.value === input;

      return {
        isValid,
        message: isValid ? "" : "Value must match the value of Account Number.",
      };
    },
  };

  return (
    <>
      <VegaBox gridColumn={1}>
        <VegaInput
          id="accountNumber"
          ref={accountNumberInputRef}
          data-vega-form="accountNumber"
          label="Account Number"
          prefixIcon="help"
          required={true}
          maxLength={17}
          maskConfig={{
            type: "custom",
            trigger: "blur",
            options: {
              mask: accountMask,
              slot: "9",
              accept: /\d/,
              insertMode: false,
              triggerAtInit: true,
            },
          }}
          disableCopyPaste={true}
          minLength={3}
          value={accountNumber ?? ""}
          onVegaChange={handleAccountNumberChanged}
        >
          <VegaPopover slot="prefix-icon" trigger="hover">
            <VegaButtonCircle
              slot="popover-content"
              size="extra-small"
              icon="fa-regular fa-circle-question"
              variant="icon-only"
            />
            <div slot="popover">
              {accountType === AccountType.BusinessChecking ? (
                <SampleCheckBusiness />
              ) : (
                <SampleCheck />
              )}
            </div>
          </VegaPopover>
        </VegaInput>
      </VegaBox>
      <VegaBox gridColumn={2}>
        <VegaInput
          id="confirmAccountNumber"
          ref={confirmAccountNumberInputRef}
          data-vega-form="confirmAccountNumber"
          label="Confirm Account Number"
          required={true}
          maxLength={17}
          maskConfig={{
            type: "custom",
            trigger: "blur",
            options: {
              mask: confirmAccountMask,
              slot: "9",
              accept: /\d/,
              insertMode: false,
              triggerAtInit: true,
            },
          }}
          disableCopyPaste={true}
          minLength={3}
          validationRules={[valueShouldMatch]}
          value={confirmAccountNumber ?? ""}
          onVegaChange={handleConfirmAccountChanged}
        />
      </VegaBox>
    </>
  );
}
