"use client";

import { SelectSourceItem } from "@globalpayments/vega";
import { VegaInputSelect } from "@globalpayments/vega-react";
import { concat } from "ramda";
import { useRef } from "react";
import { AccountTypeInputProps } from "./AccountTypeInput.types";
import { AccountType } from "@/types/enums/AccountType";

const getACHOptions = (allowCheckingOnly: boolean): SelectSourceItem[] => {
  const checkingOptions: SelectSourceItem[] = [
    {
      id: AccountType.PersonalChecking,
      displayName: "Personal Checking",
    },
    {
      id: AccountType.BusinessChecking,
      displayName: "Business Checking",
    },
  ];
  const savingsOptions: SelectSourceItem[] = [
    {
      id: AccountType.PersonalSavings,
      displayName: "Personal Savings",
    },
    {
      id: AccountType.BusinessSavings,
      displayName: "Business Savings",
    },
  ];

  return allowCheckingOnly
    ? checkingOptions
    : concat(checkingOptions, savingsOptions);
};

export default function AccountTypeInput(props: AccountTypeInputProps) {
  const accountTypeOptions = useRef(getACHOptions(props.onlyAllowChecking));

  return (
    <VegaInputSelect
      {...props}
      placeholder="-Select-"
      autoValidation={true}
      source={accountTypeOptions.current}
      vegaDropdownProps={{
        searchable: false,
      }}
    />
  );
}
