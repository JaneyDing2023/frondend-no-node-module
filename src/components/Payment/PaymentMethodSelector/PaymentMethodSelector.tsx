"use client";

import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useTerminal } from "@/hooks/useTerminalHub";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButtonLink,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaPopover,
  VegaSelectionTile,
  VegaSelectionTileGroup,
} from "@globalpayments/vega-react";
import { VegaSelectionTileGroupCustomEvent } from "@globalpayments/vega/dist/types/components";
import { equals, find, isEmpty, not, propEq, takeLast } from "ramda";
import { useCallback, useEffect, useMemo, useState } from "react";
import PaymentMethodSelectionTile from "./PaymentMethodSelectionTile";
import SavedPaymentMethodSelectionTile from "./SavedPaymentMethodSelectionTile";

const isAmountInRange = (min: number, max: number, billAmount?: number) => {
  const amount = billAmount ?? 0;
  return amount >= min && amount <= max;
};

export default function PaymentMethodSelector({
  customerId,
  amount,
  merchantConfigurations,
  paymentAccounts,
  mode,
  selectedOption,
  onPaymentMethodChange,
  updateConvenienceFee,
}: {
  customerId?: number;
  amount?: number;
  merchantConfigurations: IMerchantPaymentConfiguration;
  paymentAccounts: ICustomerAccount[];
  mode: "Payment" | "Tokenization";
  selectedOption?: PaymentOption;
  onPaymentMethodChange: (e: string) => void;
  updateConvenienceFee?: (account: ICustomerAccount) => void;
}) {
  const getDefaultPaymentType = useCallback(() => {
    if (customerId) {
      const account = find(propEq(true, "isDefault"), paymentAccounts ?? []);
      return account ?? null;
    }
    return null;
  }, [customerId, paymentAccounts]);

  const isCreditAmountInvalid = useMemo(() => {
    return !isAmountInRange(
      merchantConfigurations.minCreditPaymentAmount,
      merchantConfigurations.maxCreditPaymentAmount,
      amount
    );
  }, [
    merchantConfigurations.minCreditPaymentAmount,
    merchantConfigurations.maxCreditPaymentAmount,
    amount,
  ]);

  const isACHAmountInvalid = useMemo(() => {
    return !isAmountInRange(
      merchantConfigurations.minACHPaymentAmount,
      merchantConfigurations.maxACHPaymentAmount,
      amount
    );
  }, [
    merchantConfigurations.minACHPaymentAmount,
    merchantConfigurations.maxACHPaymentAmount,
    amount,
  ]);

  const [pinPadOptionDisabled, setPinPadOptionDisabled] = useState(true);

  const getDefaultPaymentSelection = useCallback(() => {
    if (selectedOption) return selectedOption;
    if (merchantConfigurations.defaultPaymentOption === PaymentOption.ACH) {
      if (isACHAmountInvalid) {
        if (
          merchantConfigurations.allowCredit &&
          !isCreditAmountInvalid &&
          merchantConfigurations.allowManualCardEntry
        ) {
          return "Credit";
        }
        if (!pinPadOptionDisabled) {
          return "PinPad";
        }
      } else {
        return "ACH";
      }
    } else if (
      merchantConfigurations.defaultPaymentOption === PaymentOption.Credit
    ) {
      if (isCreditAmountInvalid) {
        if (merchantConfigurations.allowAch && !isACHAmountInvalid) {
          return "ACH";
        }
        if (merchantConfigurations.allowCredit && !pinPadOptionDisabled) {
          return "PinPad";
        }
      } else if (merchantConfigurations.allowManualCardEntry) {
        return "Credit";
      }
    } else if (
      merchantConfigurations.defaultPaymentOption === PaymentOption.PinPad ||
      merchantConfigurations.defaultPaymentOption === PaymentOption.PinPadManual
    ) {
      if (pinPadOptionDisabled) {
        if (merchantConfigurations.allowAch && !isACHAmountInvalid) {
          return "ACH";
        }
        if (
          merchantConfigurations.allowCredit &&
          !isCreditAmountInvalid &&
          merchantConfigurations.allowManualCardEntry
        ) {
          return "Credit";
        }
      } else {
        return "PinPad";
      }
    }
    return "";
  }, [
    isACHAmountInvalid,
    isCreditAmountInvalid,
    merchantConfigurations.allowAch,
    merchantConfigurations.allowCredit,
    merchantConfigurations.allowManualCardEntry,
    merchantConfigurations.defaultPaymentOption,
    pinPadOptionDisabled,
    selectedOption,
  ]);

  const [customerAccountData] = useSessionStorage<ICustomerAccount | null>(
    SessionStorageKey.CustomerAccountData,
    null
  );
  const [selectedAccount, setSelectedAccount] = useState<string>(
    customerAccountData?.nickname ?? ""
  );
  const [selectedTerminal] = useTerminal();
  const [pinPadNote, setPinPadNote] = useState("");

  const isSavedPaymentDisabled = useCallback(
    (account: ICustomerAccount) => {
      if (
        account.tokenPaymentMethod === TokenPaymentMethod.Credit &&
        merchantConfigurations.allowCredit
      ) {
        switch (account.paymentMethod) {
          case PaymentMethod.MastercardCredit:
          case PaymentMethod.MastercardDebit:
            return !(
              merchantConfigurations.masterCardIsAccepted &&
              !isCreditAmountInvalid
            );
          case PaymentMethod.AmericanExpressCredit:
          case PaymentMethod.AmericanExpressDebit:
            return !(
              merchantConfigurations.americanExpressIsAccepted &&
              !isCreditAmountInvalid
            );
          case PaymentMethod.DiscoverCredit:
          case PaymentMethod.DiscoverDebit:
            return !(
              merchantConfigurations.discoverIsAccepted &&
              !isCreditAmountInvalid
            );
          case PaymentMethod.VISACredit:
          case PaymentMethod.VisaDebit:
            return !(
              merchantConfigurations.visaIsAccepted && !isCreditAmountInvalid
            );
        }
        return isCreditAmountInvalid;
      } else if (
        account.tokenPaymentMethod === TokenPaymentMethod.ACH &&
        merchantConfigurations.allowAch
      ) {
        if (!merchantConfigurations.allowAch) {
          return true;
        }
        if (
          (account.accountType === AccountType.BusinessSavings ||
            account.accountType === AccountType.PersonalSavings) &&
          merchantConfigurations.onlyAllowChecking
        ) {
          return true;
        }
        return isACHAmountInvalid;
      }
      return true;
    },
    [
      isACHAmountInvalid,
      isCreditAmountInvalid,
      merchantConfigurations.allowAch,
      merchantConfigurations.allowCredit,
      merchantConfigurations.americanExpressIsAccepted,
      merchantConfigurations.discoverIsAccepted,
      merchantConfigurations.masterCardIsAccepted,
      merchantConfigurations.onlyAllowChecking,
      merchantConfigurations.visaIsAccepted,
    ]
  );

  useEffect(() => {
    if (!selectedOption) {
      let currentSelectedAccount = "";
      if (customerAccountData !== null) {
        if (!isSavedPaymentDisabled(customerAccountData)) {
          currentSelectedAccount = customerAccountData.nickname;
        } else {
          VegaNotify.open({
            title: "Selected payment method disabled",
            message:
              "The payment method you selected cannot be used to make this payment. Please select a different payment method, or review the description of the payment method to see why it cannot be used.",
            type: "error",
            duration: 0,
          });
        }
      } else {
        const account = getDefaultPaymentType();
        if (account && !isSavedPaymentDisabled(account)) {
          currentSelectedAccount = account.nickname;
        } else {
          paymentAccounts.find((a: ICustomerAccount) => {
            if (!isSavedPaymentDisabled(a)) {
              currentSelectedAccount = a.nickname;
              return true;
            }
          });
        }
        if (currentSelectedAccount === "") {
          currentSelectedAccount = getDefaultPaymentSelection();
        }
      }
      onPaymentMethodChange(currentSelectedAccount);
      setSelectedAccount(currentSelectedAccount);
    } else {
      setSelectedAccount(PaymentOption[selectedOption]);
    }
  }, []);

  useEffect(() => {
    if (selectedTerminal?.isConnected) {
      setPinPadNote("");
      setPinPadOptionDisabled(false);
    } else {
      setPinPadNote("PinPad device not connected");
      setPinPadOptionDisabled(true);
    }
  }, [selectedTerminal]);

  const handlePaymentAccountChange = (
    e: VegaSelectionTileGroupCustomEvent<string>
  ) => {
    setSelectedAccount(e.detail);
    onPaymentMethodChange(e.detail);
    const account = find(propEq(e.detail, "nickname"), paymentAccounts ?? []);
    if (account && updateConvenienceFee) {
      updateConvenienceFee(account);
    }
  };

  return (
    <VegaSelectionTileGroup
      id="paymentAccountType"
      selectType="radio"
      data-vega-form="paymentMethod"
      value={selectedAccount}
      required
      onVegaChange={handlePaymentAccountChange}
    >
      <VegaFlex direction="col" gap="size-24">
        {not(isEmpty(paymentAccounts)) ? (
          <>
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-primary" variant="font-field-label">
                Saved Accounts
              </VegaFont>
              <VegaCard padding="size-16" variant="border">
                <VegaFlex direction="col" gap="size-16">
                  {paymentAccounts?.map((a) => (
                    <SavedPaymentMethodSelectionTile
                      key={a.nickname}
                      value={a.nickname}
                      paymentMethod={a.paymentMethod}
                      accountLast4={takeLast(4, a.accountNumber)}
                      isDefault={a.isDefault}
                      merchantConfig={merchantConfigurations}
                      billAmount={amount || 0}
                    />
                  ))}
                </VegaFlex>
              </VegaCard>
            </VegaFlex>
          </>
        ) : null}
        <VegaFlex direction="col" gap="size-8">
          <VegaFlex direction="row" gap="size-8">
            <VegaFont color="text-primary" variant="font-field-label">
              New Account
            </VegaFont>
          </VegaFlex>
          <VegaCard padding="size-16" variant="border">
            <VegaFlex direction="col" gap="size-8">
              {merchantConfigurations.allowCredit ? (
                <PaymentMethodSelectionTile
                  value="Credit"
                  paymentOption={PaymentOption.Credit}
                  isDefault={false}
                  merchantConfig={merchantConfigurations}
                  billAmount={amount || 0}
                  titleText="Credit Manual Entry"
                />
              ) : null}
              {merchantConfigurations.allowAch ? (
                <PaymentMethodSelectionTile
                  value="ACH"
                  titleText="ACH (eCheck) Manual Entry"
                  paymentOption={PaymentOption.ACH}
                  isDefault={false}
                  merchantConfig={merchantConfigurations}
                  billAmount={amount || 0}
                />
              ) : null}
              {(merchantConfigurations.allowCredit ||
                merchantConfigurations.allowDebit) &&
              equals(mode, "Payment") ? (
                <>
                  <VegaSelectionTile
                    value="PinPadManual"
                    titleText="PinPad Manual Entry"
                    prefixIcon="far fa-grid-2"
                    disabled={pinPadOptionDisabled}
                    note={pinPadNote}
                  />
                  <VegaSelectionTile
                    value="PinPad"
                    titleText="PinPad"
                    prefixIcon="far fa-mobile-screen"
                    disabled={pinPadOptionDisabled}
                    note={pinPadNote}
                  />
                </>
              ) : null}
            </VegaFlex>
          </VegaCard>
        </VegaFlex>
        {equals(mode, "Payment") ? (
          <VegaFlex gap="size-8" alignItems="center">
            <VegaFont variant="font-p2-short">
              Can&apos;t use your payment method?
            </VegaFont>
            <VegaPopover placement="right">
              <VegaButtonLink
                color="text-link"
                icon="fa-regular fa-circle-info"
                size="large"
                slot="popover-content"
              />
              <VegaBox slot="popover" width="350">
                <VegaCard>
                  <VegaBox>
                    <VegaFont variant="font-field-label-sm-em">
                      Can&apos;t use your payment method?
                    </VegaFont>
                  </VegaBox>
                  <VegaBox>
                    <VegaFont variant="font-field-label-sm">
                      Your merchant may have disabled your payment type, or may
                      not be accepting payments from your payment network.
                    </VegaFont>
                  </VegaBox>
                </VegaCard>
              </VegaBox>
            </VegaPopover>
          </VegaFlex>
        ) : null}
      </VegaFlex>
    </VegaSelectionTileGroup>
  );
}
