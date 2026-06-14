"use client";

import { getCustomerAccounts } from "@/app/api/CustomerAccountActions";
import PageHeader from "@/components/Common/PageHeader";
import {
  IMerchantPaymentConfiguration,
  IMerchantPaymentPlanConfiguration,
} from "@/types/configurations";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaAccordion,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaForm,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import {
  compose,
  descend,
  filter,
  isNil,
  isNotNil,
  not,
  prop,
  propSatisfies,
  sort,
  uniqBy,
} from "ramda";
import { useCallback, useEffect, useMemo, useState } from "react";
import ScheduledPaymentAccountSelector from "./ScheduledPaymentAccountSelector";
import ScheduledPaymentNewAccount from "./ScheduledPaymentNewAccount";
import { ICustomerAccountTracked, IScheduledPayment } from "./SetupPage.types";

export default function PaymentMethodForm({
  scheduledPayment,
  paymentConfigurations,
  paymentPlanConfigurations,
  setStep,
  onSubmit,
}: {
  scheduledPayment: IScheduledPayment;
  paymentConfigurations: IMerchantPaymentConfiguration;
  paymentPlanConfigurations: IMerchantPaymentPlanConfiguration;
  setStep: (step: number) => void;
  onSubmit: (
    primaryAccount?: ICustomerAccountTracked,
    primaryAccountFee?: number,
    primaryAccountFinalFee?: number,
    secondaryAccount?: ICustomerAccountTracked,
    secondaryAccountFee?: number,
    secondaryAccountFinalFee?: number
  ) => void;
}) {
  const [savedAccounts, setSavedAccounts] = useState<ICustomerAccountTracked[]>(
    []
  );
  const [newAccounts, setNewAccounts] = useState<ICustomerAccountTracked[]>(
    () =>
      compose(
        uniqBy(prop("nickname")),
        filter(propSatisfies(Boolean, "isNew")) as (
          arr: ICustomerAccountTracked[]
        ) => ICustomerAccountTracked[],
        filter((x): x is ICustomerAccountTracked => isNotNil(x))
      )([
        scheduledPayment.structure.primaryAccount,
        scheduledPayment.structure.secondaryAccount,
      ])
  );
  const paymentAccounts = useMemo(
    () => [...savedAccounts, ...newAccounts],
    [savedAccounts, newAccounts]
  );
  const [primaryAccount, setPrimaryAccount] = useState<
    ICustomerAccountTracked | undefined
  >(scheduledPayment.structure.primaryAccount);
  const [primaryAccountFee, setPrimaryAccountFee] = useState<
    number | undefined
  >(scheduledPayment.structure.paymentFeeAmount);
  const [primaryAccountFinalFee, setPrimaryAccountFinalFee] = useState<
    number | undefined
  >(scheduledPayment.structure.finalPaymentFeeAmount);
  const [secondaryAccount, setSecondaryAccount] = useState<
    ICustomerAccountTracked | undefined
  >(scheduledPayment.structure.secondaryAccount);
  const [secondaryAccountFee, setSecondaryAccountFee] = useState<
    number | undefined
  >(scheduledPayment.structure.secondaryAccountPaymentFee);
  const [secondaryAccountFinalFee, setSecondaryAccountFinalFee] = useState<
    number | undefined
  >(scheduledPayment.structure.secondaryAccountFinalPaymentFee);
  const [loadingSavedAccounts, setLoadingSavedAccounts] = useState(false);
  const [primaryFeeIsLoading, setPrimaryFeeIsLoading] = useState(false);
  const [secondaryFeeIsLoading, setSecondaryFeeIsLoading] = useState(false);
  const [isSecondaryOpen, setIsSecondaryOpen] = useState(
    not(isNil(secondaryAccount))
  );
  const [error, setError] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  const { merchant } = useParams<MerchantRoute>();

  const getSavedAccounts = useCallback(
    async (customerId: number) => {
      setLoadingSavedAccounts(true);

      const accounts = await getCustomerAccounts(
        merchant,
        customerId.toString()
      );

      setLoadingSavedAccounts(false);

      if (accounts.isSuccessful) {
        const fetchedAccounts = sort(
          descend(prop("isDefault")),
          accounts.achCustomerAccounts
            .concat(
              accounts.creditCardCustomerAccounts,
              accounts.debitCardCustomerAccounts
            )
            .map((account) => ({ ...account, isNew: false }))
        );
        setSavedAccounts(fetchedAccounts);
        setError(undefined);
        return fetchedAccounts;
      }

      setSavedAccounts([]);
      setError(accounts.message || "Failed to load customer accounts.");
      return [];
    },
    [merchant]
  );

  useEffect(() => {
    if (scheduledPayment.customer?.customerId) {
      getSavedAccounts(scheduledPayment.customer.customerId);
    } else {
      setSavedAccounts([]);
    }
  }, [scheduledPayment.customer?.customerId, getSavedAccounts]);

  return (
    <>
      <VegaForm
        data-vega-form="payment-method-form"
        onVegaFormSubmit={(e) => {
          e.preventDefault();

          if (primaryAccount) {
            setStep(4);
            onSubmit(
              primaryAccount,
              primaryAccountFee,
              primaryAccountFinalFee,
              secondaryAccount,
              secondaryAccountFee,
              secondaryAccountFinalFee
            );
          }
        }}
      >
        <VegaFlex direction="col" gap="size-24">
          <VegaCard padding="size-24" variant="border">
            <VegaFlex direction="col" gap="size-32">
              <VegaFlex
                gap="size-8"
                alignItems="center"
                justifyContent="space-between"
              >
                <PageHeader
                  textPrimary="Payment Method"
                  textSecondary="Select primary payment method for this scheduled payment and optionally add a secondary one for backup."
                  variant="font-h5"
                />
                <VegaButton
                  variant="secondary"
                  label="Add New Payment Method"
                  icon="fa-solid fa-plus"
                  onVegaClick={() => setIsOpen(true)}
                />
              </VegaFlex>
              <VegaCard padding="size-24" variant="border">
                <VegaFlex direction="col" gap="size-32">
                  <PageHeader
                    textPrimary="Primary Payment Method"
                    textSecondary="Choose a payment option from the saved list, or you can add a new one by clicking 'Add New Payment Method'."
                    variant="font-h6"
                  />
                  <ScheduledPaymentAccountSelector
                    paymentAmount={Number(
                      scheduledPayment.structure.paymentAmount
                    )}
                    finalPaymentAmount={
                      scheduledPayment.structure.finalPaymentAmount ||
                      Number(scheduledPayment.structure.paymentAmount)
                    }
                    paymentAccounts={paymentAccounts}
                    configurations={paymentConfigurations}
                    merchant={merchant}
                    selectedAccount={primaryAccount}
                    setSelectedAccount={setPrimaryAccount}
                    accountFee={scheduledPayment.structure.paymentFeeAmount}
                    accountFinalFee={
                      scheduledPayment.structure.finalPaymentFeeAmount
                    }
                    loadingSavedAccounts={loadingSavedAccounts}
                    isFeeLoading={primaryFeeIsLoading}
                    setAccountFee={setPrimaryAccountFee}
                    setAccountFinalFee={setPrimaryAccountFinalFee}
                    setFeeIsLoading={setPrimaryFeeIsLoading}
                    error={error}
                    isSelectionRequired={true}
                  />
                </VegaFlex>
              </VegaCard>
              <VegaCard variant="border">
                <VegaAccordion
                  expand={isSecondaryOpen}
                  onVegaExpand={(e) => setIsSecondaryOpen(e.detail)}
                >
                  <div slot="accordion-title">
                    <PageHeader
                      textPrimary="Secondary Payment Method (Optional)"
                      textSecondary="Choose a payment option from saved list, or you can add a new one by clicking 'Add New Payment Method'."
                      variant="font-h6"
                    />
                  </div>
                  <div slot="accordion-content">
                    <ScheduledPaymentAccountSelector
                      paymentAmount={Number(
                        scheduledPayment.structure.paymentAmount
                      )}
                      finalPaymentAmount={
                        scheduledPayment.structure.finalPaymentAmount
                      }
                      paymentAccounts={paymentAccounts}
                      loadingSavedAccounts={loadingSavedAccounts}
                      configurations={paymentConfigurations}
                      merchant={merchant}
                      selectedAccount={secondaryAccount}
                      setSelectedAccount={setSecondaryAccount}
                      accountFee={
                        scheduledPayment.structure.secondaryAccountPaymentFee
                      }
                      accountFinalFee={
                        scheduledPayment.structure
                          .secondaryAccountFinalPaymentFee
                      }
                      setAccountFee={setSecondaryAccountFee}
                      setAccountFinalFee={setSecondaryAccountFinalFee}
                      setFeeIsLoading={setSecondaryFeeIsLoading}
                      isFeeLoading={secondaryFeeIsLoading}
                      error={error}
                      isSelectionRequired={false}
                    />
                  </div>
                </VegaAccordion>
              </VegaCard>
            </VegaFlex>
          </VegaCard>
          <VegaFlex gap="size-8" justifyContent="end">
            <VegaButton
              variant="secondary"
              label="Back"
              icon="fa-solid fa-chevron-left"
              onVegaClick={() => setStep(2)}
            />
            <VegaButton
              id="view-schedule-next-button"
              type="submit"
              variant="primary"
              label="Next"
              icon="fa-solid fa-chevron-right"
              iconAlign="right"
              disabled={
                loadingSavedAccounts ||
                primaryFeeIsLoading ||
                secondaryFeeIsLoading
              }
            />
          </VegaFlex>
        </VegaFlex>
      </VegaForm>
      {isOpen ? (
        <VegaModal
          open={isOpen}
          backdrop="static"
          handleClose={() => {
            setIsOpen(false);
            return true;
          }}
        >
          <div slot="modal-title">
            <PageHeader
              textPrimary="Add New Payment Method"
              textSecondary="Add a new payment method for this scheduled payment."
            />
          </div>
          <ScheduledPaymentNewAccount
            configurations={paymentConfigurations}
            enableManualAchEntry={
              paymentPlanConfigurations.enableManualACHEntryforPaymentPlansandRecurringPayments
            }
            enableManualCardEntry={
              paymentPlanConfigurations.enableManualCardEntryforPaymentPlansandRecurringPayments
            }
            enablePax={
              paymentPlanConfigurations.enablePaxforPaymentPlansandRecurringPayments
            }
            amount={Number(scheduledPayment.structure.paymentAmount)}
            merchant={merchant}
            customerId={scheduledPayment.customer?.customerId ?? 0}
            close={setIsOpen}
            setNewToken={async (
              account: ICustomerAccountTracked | null,
              paymentType: string
            ) => {
              if (account) {
                setNewAccounts((prev) => [
                  ...prev,
                  { ...account, isDefault: false },
                ]);
                if (paymentType === "primary") {
                  setPrimaryAccount(account);
                } else if (paymentType === "secondary") {
                  setSecondaryAccount(account);
                  setIsSecondaryOpen(true);
                }
              } else if (scheduledPayment.customer?.customerId) {
                // Terminal tokenization with customerId saves to customer account
                // Store current accounts to find the newly added one after refresh
                const accountsBeforeRefresh = [...savedAccounts];

                // Refresh saved accounts to pick up the newly created token
                const refreshedAccounts = await getSavedAccounts(
                  scheduledPayment.customer.customerId
                );

                // Find and auto-select the newly added account by comparing tokens
                const newAccount = refreshedAccounts.find(
                  (acc) =>
                    !accountsBeforeRefresh.some(
                      (prev) => prev.token === acc.token
                    )
                );

                if (newAccount) {
                  if (paymentType === "primary") {
                    setPrimaryAccount(newAccount);
                  } else if (paymentType === "secondary") {
                    setSecondaryAccount(newAccount);
                    setIsSecondaryOpen(true);
                  }
                }
              }
            }}
          />
        </VegaModal>
      ) : null}
    </>
  );
}
