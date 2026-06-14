"use client";

import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { CreateCustomerAccount } from "@/types/CustomerAccount";
import { AccountType } from "@/types/enums/AccountType";
import { AchStandardEntryClass } from "@/types/enums/AchStandardEntryClass";
import { AchStandardEntryClassTitle } from "@/types/enums/AchStandardEntryClassTitle";
import { SelectSourceItem } from "@globalpayments/vega";
import {
  VegaCheckbox,
  VegaFlex,
  VegaGrid,
  VegaInput,
  VegaInputSelect,
} from "@globalpayments/vega-react";
import { useState } from "react";
import AccountNumberGroup from "../AccountNumberGroup/AccountNumberGroup";
import AccountTypeInput from "../AccountTypeInput/AccountTypeInput";
import RoutingNumberInput from "../RoutingNumberInput/RoutingNumberInput";

const secOptions: SelectSourceItem[] = [
  {
    id: AchStandardEntryClass.TEL.toString(),
    displayName: AchStandardEntryClassTitle.TEL,
  },
  {
    id: AchStandardEntryClass.PPD.toString(),
    displayName: AchStandardEntryClassTitle.PPD,
  },
];

export default function AchEntryForm({
  accountNumber,
  accountType,
  isDefault,
  nameOnAccount,
  routingNumber,
  onlyAllowChecking,
  achStandardEntryClass,
  customerAccountUpdater,
}: {
  accountNumber: string;
  accountType: string;
  isDefault: boolean;
  nameOnAccount: string;
  routingNumber: string;
  onlyAllowChecking: boolean;
  achStandardEntryClass?: string;
  customerAccountUpdater: ObjectReducerDispatch<CreateCustomerAccount>;
}) {
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");

  return (
    <VegaFlex gap="size-24" direction="col">
      <VegaInputSelect
        id="achStandardEntryClass"
        data-vega-form="achStandardEntryClass"
        label="Authorization Method"
        required={true}
        source={secOptions}
        value={achStandardEntryClass || ""}
        vegaDropdownProps={{
          searchable: false,
        }}
        onVegaChange={(e) =>
          customerAccountUpdater({
            type: "change",
            prop: "achStandardEntryClass",
            value: e.detail as string,
          })
        }
      />
      <VegaInput
        data-vega-form="nameOnAccount"
        id="nameOnAccount"
        label="Name on Account"
        value={nameOnAccount || ""}
        required={true}
        onVegaChange={(e) =>
          customerAccountUpdater({
            type: "change",
            prop: "nameOnAccount",
            value: e.detail,
          })
        }
      />
      <VegaGrid column={2} gap="size-24">
        <AccountTypeInput
          id="accountType"
          data-vega-form="accountType"
          label="Account Type"
          required={true}
          value={accountType || ""}
          onlyAllowChecking={onlyAllowChecking}
          onVegaChange={(e) =>
            customerAccountUpdater({
              type: "change",
              prop: "accountType",
              value: e.detail as AccountType,
            })
          }
        />
        <RoutingNumberInput
          accountType={accountType}
          value={routingNumber || ""}
          required={true}
          onVegaChange={(e) =>
            customerAccountUpdater({
              type: "change",
              prop: "routingNumber",
              value: e.detail,
            })
          }
        />
        <AccountNumberGroup
          accountNumber={accountNumber || ""}
          accountType={accountType}
          confirmAccountNumber={confirmAccountNumber || ""}
          onAccountNumberChange={(value) =>
            customerAccountUpdater({
              type: "change",
              prop: "accountNumber",
              value,
            })
          }
          onConfirmAccountNumberChange={(value: string) =>
            setConfirmAccountNumber(value)
          }
        />
      </VegaGrid>
      <VegaCheckbox
        data-vega-form="isDefault"
        id="isDefault"
        checked={isDefault}
        onVegaChange={(e) =>
          customerAccountUpdater({
            type: "change",
            prop: "isDefault",
            value: e.detail as boolean,
          })
        }
      >
        Make primary payment method
      </VegaCheckbox>
    </VegaFlex>
  );
}
