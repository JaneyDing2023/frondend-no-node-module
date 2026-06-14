"use client";

import { getSavedAccountFeeAsync } from "@/app/api/FeeActions";
import EmptyStateCard from "@/components/ModalCard/EmptyStateCard";
import SavedPaymentMethodSelectionTile from "@/components/Payment/PaymentMethodSelector/SavedPaymentMethodSelectionTile";
import CardCircleIcon from "@/components/images/CardCircleIcon";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { VegaSelectionTileGroupCustomEvent } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaButtonLink,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaIcon,
  VegaLoadingIndicator,
  VegaPopover,
  VegaSelectionTileGroup,
} from "@globalpayments/vega-react";
import { useFormatter } from "next-intl";
import { equals, isEmpty, isNil, not, or, takeLast } from "ramda";
import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ICustomerAccountTracked } from "./SetupPage.types";

export default function ScheduledPaymentAccountSelector({
  configurations,
  paymentAmount,
  finalPaymentAmount,
  paymentAccounts,
  merchant,
  selectedAccount,
  accountFee,
  accountFinalFee,
  loadingSavedAccounts,
  isFeeLoading,
  error,
  isSelectionRequired,
  setSelectedAccount,
  setAccountFee,
  setAccountFinalFee,
  setFeeIsLoading,
}: {
  configurations: IMerchantPaymentConfiguration;
  paymentAmount?: number;
  finalPaymentAmount?: number;
  paymentAccounts: ICustomerAccountTracked[];
  merchant: string;
  selectedAccount?: ICustomerAccountTracked;
  accountFee?: number;
  accountFinalFee?: number;
  loadingSavedAccounts: boolean;
  isFeeLoading: boolean;
  error?: string;
  isSelectionRequired: boolean;
  setSelectedAccount: Dispatch<
    SetStateAction<ICustomerAccountTracked | undefined>
  >;
  setAccountFee: Dispatch<SetStateAction<number | undefined>>;
  setAccountFinalFee: Dispatch<SetStateAction<number | undefined>>;
  setFeeIsLoading: Dispatch<SetStateAction<boolean>>;
}) {
  const [fee, setFee] = useState<{
    amount?: number;
    error?: string;
  }>({ amount: accountFee });
  const [finalFee, setFinalFee] = useState<{
    amount?: number;
    error?: string;
  }>({ amount: accountFinalFee });
  const [feesHaveBeenLoaded, setFeesHaveBeenLoaded] = useState<boolean>(
    not(isNil(accountFee))
  );
  const formatter = useFormatter();

  const getFee = useCallback(
    async (account: ICustomerAccountTracked) => {
      setFeeIsLoading(true);
      setFee((previous) => ({
        ...previous,
        error: undefined,
      }));
      setFinalFee((previous) => ({
        ...previous,
        error: undefined,
      }));

      const result = await getSavedAccountFeeAsync(
        {
          paymentMethod: account.paymentMethod,
          baseAmount: paymentAmount || 0,
          language: 1,
        },
        merchant
      );

      if (result.isSuccessful) {
        setFee({
          amount: result.convenienceFee,
          error: undefined,
        });
        setAccountFee(result.convenienceFee);
      } else {
        setFee({
          amount: 0,
          error: result.message || "Error calculating fee.",
        });
        setAccountFee(undefined);
      }

      // Calculate fee for final payment if different from amount
      if (not(equals(paymentAmount, finalPaymentAmount))) {
        const result = await getSavedAccountFeeAsync(
          {
            paymentMethod: account.paymentMethod,
            baseAmount: finalPaymentAmount || 0,
            language: 1,
          },
          merchant
        );

        if (result.isSuccessful) {
          setFinalFee({
            amount: result.convenienceFee,
            error: undefined,
          });
          setAccountFinalFee(result.convenienceFee);
        } else {
          setFinalFee((previous) => ({
            amount: previous.amount,
            error: result.message || "Error calculating fee.",
          }));
          setAccountFinalFee(undefined);
        }
      }

      setFeesHaveBeenLoaded(true);
      setFeeIsLoading(false);
    },
    [
      paymentAmount,
      finalPaymentAmount,
      merchant,
      setAccountFee,
      setAccountFinalFee,
      setFeeIsLoading,
    ]
  );

  //The parent component tracks the selected account and adding a new one happens outside of this component so we need to be reactive to the change.
  useEffect(() => {
    if (selectedAccount) {
      getFee(selectedAccount);
    }
  }, [selectedAccount, getFee]);

  const handlePaymentAccountChange = async (
    e: VegaSelectionTileGroupCustomEvent<string>
  ) => {
    const account = paymentAccounts.find((a) => a.nickname === e.detail);

    if (account) {
      setSelectedAccount(account);
    }
  };

  const feeDisplay = useMemo(
    () =>
      feesHaveBeenLoaded
        ? `${configurations.convenienceFeeLabel} for payment amount ${formatter.number(
            paymentAmount ?? 0,
            {
              style: "currency",
              currency: "USD",
            }
          )} will be ${formatter.number(fee.amount ?? 0, {
            style: "currency",
            currency: "USD",
          })}`
        : `Select a payment method to see ${configurations.convenienceFeeLabel} amount.`,
    [
      feesHaveBeenLoaded,
      configurations.convenienceFeeLabel,
      paymentAmount,
      fee.amount,
      formatter,
    ]
  );

  const finalFeeDisplay = useMemo(
    () =>
      equals(paymentAmount, finalPaymentAmount)
        ? ""
        : feesHaveBeenLoaded
          ? `${configurations.convenienceFeeLabel} for final payment amount ${formatter.number(
              finalPaymentAmount ?? 0,
              {
                style: "currency",
                currency: "USD",
              }
            )} will be ${formatter.number(finalFee.amount ?? 0, {
              style: "currency",
              currency: "USD",
            })}`
          : "",
    [
      feesHaveBeenLoaded,
      configurations.convenienceFeeLabel,
      finalPaymentAmount,
      finalFee.amount,
      formatter,
      paymentAmount,
    ]
  );

  if (loadingSavedAccounts) {
    return (
      <VegaFlex justifyContent="center">
        <VegaLoadingIndicator
          size="default"
          label="Loading customer accounts..."
        />
      </VegaFlex>
    );
  } else {
    return (
      <VegaSelectionTileGroup
        id="paymentAccountType"
        data-vega-form="paymentAccountType"
        selectType="radio"
        required={isSelectionRequired}
        value={selectedAccount?.nickname ?? ""}
        onVegaChange={handlePaymentAccountChange}
      >
        <VegaFlex direction="col" gap="size-24">
          {not(isEmpty(paymentAccounts)) ? (
            <>
              <VegaGrid column={2} gap="size-12">
                {paymentAccounts?.map((a) => (
                  <SavedPaymentMethodSelectionTile
                    key={a.nickname}
                    value={a.nickname}
                    isDefault={false}
                    accountLast4={takeLast(4, a.accountNumber)}
                    paymentMethod={a.paymentMethod}
                    merchantConfig={configurations}
                    billAmount={paymentAmount || 0}
                  />
                ))}
              </VegaGrid>
              <>
                <VegaFlex gap="size-8" alignItems="center">
                  <VegaFont variant="font-p2-short">
                    Can&apos;t use a payment method?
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
                            Can&apos;t use a payment method?
                          </VegaFont>
                        </VegaBox>
                        <VegaBox>
                          <VegaFont variant="font-field-label-sm">
                            Your merchant may have disabled various payment
                            types, or may not be accepting payments from the
                            particular payment network.
                          </VegaFont>
                        </VegaBox>
                      </VegaCard>
                    </VegaBox>
                  </VegaPopover>
                </VegaFlex>
                <VegaCard
                  padding="size-16"
                  variant="border"
                  backgroundColor="bg-page"
                >
                  <VegaFlex
                    gap="size-8"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <VegaFlex gap="size-8" alignItems="center">
                      {isFeeLoading ? (
                        <VegaFlex gap="size-12" alignItems="center">
                          <VegaLoadingIndicator size="micro" shape="circle" />
                          <VegaFont variant="font-p2-short">
                            Calculating {configurations.convenienceFeeLabel}...
                          </VegaFont>
                        </VegaFlex>
                      ) : or(fee.error, finalFee.error) ? (
                        <>
                          <VegaIcon
                            icon="fa-solid fa-circle-exclamation"
                            color="text-error"
                            size="size-24"
                          />
                          <VegaFont variant="font-p2-short" color="text-error">
                            {fee.error || finalFee.error}
                          </VegaFont>
                        </>
                      ) : (
                        <>
                          <VegaIcon
                            icon="fa-solid fa-info-circle"
                            color="text-primary"
                            size="size-24"
                          />
                          <VegaFlex direction="col" gap="size-4">
                            <VegaFont variant="font-p2-short">
                              {feeDisplay}
                            </VegaFont>
                            {finalFeeDisplay ? (
                              <VegaFont variant="font-p2-short">
                                {finalFeeDisplay}
                              </VegaFont>
                            ) : null}
                          </VegaFlex>
                        </>
                      )}
                    </VegaFlex>
                    {or(fee.error, finalFee.error) ? (
                      <VegaButton
                        variant="secondary"
                        label="Try again"
                        icon="fa-solid fa-rotate-right"
                        size="small"
                        onVegaClick={() => {
                          if (selectedAccount) {
                            getFee(selectedAccount);
                          }
                        }}
                      />
                    ) : null}
                  </VegaFlex>
                </VegaCard>
              </>
            </>
          ) : (
            <EmptyStateCard
              title="No payment methods found."
              subTitle='Use the "+ Add New Payment Method" button above to add a new account.'
              variant="border"
              icon={<CardCircleIcon altText={"Card Circle Icon"} />}
            />
          )}
        </VegaFlex>
        {error ? (
          <VegaCard
            padding="size-16"
            variant="border"
            backgroundColor="bg-page"
          >
            <VegaFlex
              gap="size-8"
              alignItems="center"
              justifyContent="space-between"
            >
              <VegaFlex gap="size-8" alignItems="center">
                <VegaIcon
                  icon="fa-solid fa-circle-exclamation"
                  color="text-error"
                  size="size-24"
                />
                <VegaFont variant="font-p2-short" color="text-error">
                  {error}
                </VegaFont>
              </VegaFlex>
            </VegaFlex>
          </VegaCard>
        ) : null}
      </VegaSelectionTileGroup>
    );
  }
}
