"use client";

import {
  getAccountTokenById,
  tokenizePaymentMethod,
} from "@/app/api/TokenActions";
import AccountNumberGroup from "@/components/AccountNumberGroup/AccountNumberGroup";
import AccountTypeInput from "@/components/AccountTypeInput/AccountTypeInput";
import CountryInputSelect from "@/components/Common/CountryInputSelect";
import StateInputSelect from "@/components/Common/StateInputSelect";
import CreditCardInput from "@/components/CreditCardInput/CreditCardInput";
import ExpirationDate from "@/components/ExpirationDate/ExpirationDate";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import PageCard from "@/components/Page/PageCard";
import PaymentMethodSelectionTile from "@/components/Payment/PaymentMethodSelector/PaymentMethodSelectionTile";
import RoutingNumberInput from "@/components/RoutingNumberInput/RoutingNumberInput";
import CardSwipeError from "@/components/Common/CardSwipe/CardSwipeError";
import CardSwipeProgress from "@/components/Common/CardSwipe/CardSwipeProgress";
import CardSwipeSuccess from "@/components/Transaction/ScheduledPayment/AddCardSwipe/CardSwipeSuccess";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useTerminal, useToken } from "@/hooks/useTerminalHub";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { AccountType } from "@/types/enums/AccountType";
import { AchStandardEntryClass } from "@/types/enums/AchStandardEntryClass";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { ProgressState } from "@/types/enums/ProgressState";
import { TerminalActionStatus } from "@/types/terminal/enums/TransactionState";
import { IPaymentForm } from "@/types/IPaymentForm";
import {
  IAchTokenizationRequest,
  ICreditTokenizationRequest,
  TokenizationRequest,
} from "@/types/Tokenization.types";
import {
  VegaBox,
  VegaButton,
  VegaFlex,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaLoadingIndicator,
  VegaProgressTracker,
  VegaRadio,
  VegaRadioGroup,
  VegaSelectionTile,
  VegaSelectionTileGroup,
} from "@globalpayments/vega-react";
import { equals } from "ramda";
import { useRef, useState } from "react";
import { ICustomerAccountTracked } from "./SetupPage.types";

const steps = ["Payment Method", "Payment Method Details", "Saving Changes"];

const createTokenizationRequest = (
  paymentOption: PaymentOption,
  paymentData: IPaymentForm
): TokenizationRequest => {
  if (equals(paymentOption, PaymentOption.Credit)) {
    const [month = "0", year = "0"] = (paymentData.expirationDate || "").split(
      "/"
    );
    return {
      cardNumber: paymentData.creditCardNumber,
      expirationMonth: month,
      expirationYear: year,
      nameOnAccount: paymentData.nameOnAccount,
      postal: paymentData.postal,
      method: "credit",
    } as ICreditTokenizationRequest;
  } else {
    return {
      routingNumber: paymentData.routingNumber,
      accountNumber: paymentData.accountNumber.toString(),
      accountType: paymentData.accountType,
      nameOnAccount: paymentData.nameOnAccount,
      firstName: paymentData.firstName,
      lastName: paymentData.lastName,
      method: "checking",
      achStandardEntryClass: AchStandardEntryClass.PPD,
    } as IAchTokenizationRequest;
  }
};

export default function ScheduledPaymentNewAccount({
  configurations,
  enableManualCardEntry,
  enableManualAchEntry,
  enablePax,
  amount,
  merchant,
  customerId,
  close,
  setNewToken,
}: {
  configurations: IMerchantPaymentConfiguration;
  enableManualCardEntry: boolean;
  enableManualAchEntry: boolean;
  enablePax: boolean;
  amount?: number;
  merchant: string;
  customerId: number;
  close: (value: boolean) => void;
  setNewToken: (
    token: ICustomerAccountTracked | null,
    paymentType: string
  ) => void;
}) {
  const [account, setAccount] = useObjectReducer({} as IPaymentForm);
  const [selectedAccount, setSelectedAccount] = useState<PaymentOption>();
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [message, setMessage] = useState<string>("");
  const [current, completedSteps, setStep] = useProgressStepTracker(steps);
  const [paymentType, setPaymentType] = useState<string>();
  const [selectedTerminal] = useTerminal();
  const [tokenStatus, startToken, cancelToken] = useToken(merchant, customerId);
  const formRef = useRef<HTMLVegaFormElement>(null);
  const accountToken = useRef<ICustomerAccountTracked>(null);

  const handleSubmit = async (paymentData: IPaymentForm) => {
    setProgressState(ProgressState.InProgress);

    if (selectedAccount) {
      const request = createTokenizationRequest(selectedAccount, paymentData);
      const tokenizeResponse = await tokenizePaymentMethod(request, merchant);

      if (tokenizeResponse.isSuccessful) {
        const tokenResponse = await getAccountTokenById(
          merchant,
          tokenizeResponse.tokenId
        );

        if (tokenResponse.isSuccessful) {
          accountToken.current = { ...tokenResponse.accountToken, isNew: true };
          setProgressState(ProgressState.Succeeded);
        }
      } else {
        setMessage(
          tokenizeResponse.message ||
            "Unknown error occurred during tokenization."
        );
        setProgressState(ProgressState.Failed);
      }
    }
  };

  return (
    <VegaFlex direction="col" gap="size-24">
      <VegaProgressTracker
        steps={steps}
        current={current}
        completedSteps={completedSteps}
        direction="horizontal"
      />
      {current === 0 ? (
        <VegaForm
          data-vega-form="payment-method-selection-form"
          onVegaFormSubmit={(e) => {
            e.preventDefault();

            const formData = e.detail as { paymentOption: PaymentOption };

            setSelectedAccount(formData.paymentOption);

            // If PinPad or PinPadManual is selected, skip to step 2 and start the token process
            if (
              formData.paymentOption === PaymentOption.PinPad ||
              formData.paymentOption === PaymentOption.PinPadManual
            ) {
              setStep(2);
              if (selectedTerminal) {
                startToken(selectedTerminal, {
                  processingMethod: "Credit",
                  payor: account,
                });
              }
            } else {
              setStep(1);
            }
          }}
        >
          <VegaFlex direction="col" gap="size-24">
            <PageCard
              variant="border"
              header="Choose Payment Method"
              subHeader="Select an option from the choices below."
              headerVariant="font-h6"
            >
              <VegaSelectionTileGroup
                id="paymentOption"
                data-vega-form="paymentOption"
                selectType="radio"
                required={true}
                value={selectedAccount}
                onVegaChange={(e) => {
                  setSelectedAccount(e.detail as PaymentOption);
                  setAccount({ type: "reset", partial: {} as IPaymentForm });
                }}
              >
                <VegaGrid column={2} gap="size-16">
                  {configurations.allowCredit && enableManualCardEntry ? (
                    <PaymentMethodSelectionTile
                      value={PaymentOption.Credit}
                      paymentOption={PaymentOption.Credit}
                      isDefault={false}
                      merchantConfig={configurations}
                      billAmount={amount || 0}
                      titleText="Credit Manual Entry"
                    />
                  ) : null}
                  {configurations.allowAch && enableManualAchEntry ? (
                    <PaymentMethodSelectionTile
                      value={PaymentOption.ACH}
                      titleText="ACH (eCheck) Manual Entry"
                      paymentOption={PaymentOption.ACH}
                      isDefault={false}
                      merchantConfig={configurations}
                      billAmount={amount || 0}
                    />
                  ) : null}
                  {configurations.allowCredit && enablePax ? (
                    <>
                      <VegaSelectionTile
                        value={PaymentOption.PinPadManual}
                        titleText="PinPad Manual Entry"
                        prefixIcon="far fa-grid-2"
                        disabled={selectedTerminal?.isConnected ? false : true}
                        note={
                          selectedTerminal?.isConnected
                            ? ""
                            : "PinPad device not connected"
                        }
                      />
                      <VegaSelectionTile
                        value={PaymentOption.PinPad}
                        titleText="PinPad"
                        prefixIcon="far fa-mobile-screen"
                        disabled={selectedTerminal?.isConnected ? false : true}
                        note={
                          selectedTerminal?.isConnected
                            ? ""
                            : "PinPad device not connected"
                        }
                      />
                    </>
                  ) : null}
                </VegaGrid>
              </VegaSelectionTileGroup>
            </PageCard>
            <VegaFlex gap="size-8" justifyContent="end">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={() => close(false)}
              />
              <VegaButton
                label="Next"
                variant="primary"
                type="submit"
                icon="fa-regular fa-chevron-right"
                iconAlign="right"
              />
            </VegaFlex>
          </VegaFlex>
        </VegaForm>
      ) : null}
      {current === 1 ? (
        <VegaForm
          data-vega-form="scheduled-payment-new-account-form"
          ref={formRef}
          disableBlurValidation={true}
          onVegaFormSubmit={async (e) => {
            e.preventDefault();

            setStep(2);
            handleSubmit(e.detail as IPaymentForm);
          }}
        >
          <VegaFlex direction="col" gap="size-24">
            <PageCard
              variant="border"
              header="Enter Payment Method Information"
              subHeader="Provide the payment information for the new payment option."
            >
              <VegaGrid column={2} gap="size-16">
                {selectedAccount === "Credit" ? (
                  <>
                    <VegaInput
                      id="nameOnAccount"
                      data-vega-form="nameOnAccount"
                      label="Name on Card"
                      required={true}
                      value={account.nameOnAccount || ""}
                      onVegaChange={(e) =>
                        setAccount({
                          type: "change",
                          prop: "nameOnAccount",
                          value: e.detail as string,
                        })
                      }
                    />
                    <CreditCardInput
                      id="creditCardNumber"
                      data-vega-form="creditCardNumber"
                      label="Credit Card Number"
                      americanExpressIsAccepted={
                        configurations.americanExpressIsAccepted
                      }
                      discoverIsAccepted={configurations.discoverIsAccepted}
                      masterCardIsAccepted={configurations.masterCardIsAccepted}
                      visaIsAccepted={configurations.visaIsAccepted}
                      required={true}
                      value={account.creditCardNumber || ""}
                      onVegaChange={(e) =>
                        setAccount({
                          type: "change",
                          prop: "creditCardNumber",
                          value: e.detail as string,
                        })
                      }
                    />
                    <ExpirationDate
                      id="expirationDate"
                      data-vega-form="expirationDate"
                      label="Expiration Date"
                      required={true}
                      value={account.expirationDate || ""}
                      onVegaChange={(e) =>
                        setAccount({
                          type: "change",
                          prop: "expirationDate",
                          value: e.detail as string,
                        })
                      }
                    />
                    <VegaInput
                      id="securityCode"
                      data-vega-form="securityCode"
                      label="Security Code"
                      placeholder="000"
                      maxLength={4}
                    />
                  </>
                ) : null}
                {selectedAccount === "ACH" ? (
                  <>
                    <VegaBox gridColumn="1 / span 2">
                      <VegaInput
                        id="nameOnAccount"
                        data-vega-form="nameOnAccount"
                        label="Name on Account"
                        maxLength={50}
                        required={true}
                        value={account.nameOnAccount || ""}
                        onVegaChange={(e) =>
                          setAccount({
                            type: "change",
                            prop: "nameOnAccount",
                            value: e.detail as string,
                          })
                        }
                      />
                    </VegaBox>
                    <AccountTypeInput
                      id="accountType"
                      data-vega-form="accountType"
                      label="Account Type"
                      required={true}
                      onlyAllowChecking={configurations.onlyAllowChecking}
                      value={account.accountType}
                      onVegaChange={(e) =>
                        setAccount({
                          type: "change",
                          prop: "accountType",
                          value: e.detail as AccountType,
                        })
                      }
                    />
                    <RoutingNumberInput
                      accountType={
                        account.accountType ?? AccountType.PersonalChecking
                      }
                      required={true}
                      value={account.routingNumber}
                      onVegaChange={(e) => {
                        setAccount({
                          type: "change",
                          prop: "routingNumber",
                          value: e.detail as string,
                        });
                      }}
                    />
                    <AccountNumberGroup
                      accountType={
                        account.accountType ?? AccountType.PersonalChecking
                      }
                      accountNumber={account?.accountNumber?.toString() || ""}
                      confirmAccountNumber={
                        account?.confirmAccountNumber?.toString() || ""
                      }
                      onAccountNumberChange={(value) =>
                        setAccount({
                          type: "change",
                          prop: "accountNumber",
                          value: value,
                        })
                      }
                      onConfirmAccountNumberChange={(value) =>
                        setAccount({
                          type: "change",
                          prop: "confirmAccountNumber",
                          value: value,
                        })
                      }
                    />
                    <VegaInput
                      id="lastName"
                      data-vega-form="lastName"
                      label="Last Name"
                      maxLength={100}
                      required={true}
                      value={account.lastName || ""}
                      onVegaChange={(e) =>
                        setAccount({
                          type: "change",
                          prop: "lastName",
                          value: e.detail as string,
                        })
                      }
                    />
                  </>
                ) : null}
                <VegaBox
                  gridColumn={
                    selectedAccount === "ACH" ? undefined : "1 / span 2"
                  }
                >
                  <VegaInput
                    id="address"
                    data-vega-form="address"
                    label="Address"
                    maxLength={100}
                    required={configurations.addressIsRequired}
                    value={account.address || ""}
                    onVegaChange={(e) =>
                      setAccount({
                        type: "change",
                        prop: "address",
                        value: e.detail as string,
                      })
                    }
                  />
                </VegaBox>
                <VegaInput
                  id="city"
                  data-vega-form="city"
                  label="City"
                  maxLength={50}
                  required={configurations.cityIsRequired}
                  value={account.city || ""}
                  onVegaChange={(e) =>
                    setAccount({
                      type: "change",
                      prop: "city",
                      value: e.detail as string,
                    })
                  }
                />
                <StateInputSelect
                  isResettable={true}
                  defaultValue={account.state || ""}
                  country={account.country || "US"}
                  required={configurations.stateIsRequired}
                  updater={setAccount}
                />
                <CountryInputSelect
                  isResettable={true}
                  defaultValue={account.country || "US"}
                  updater={setAccount}
                />
                <VegaInput
                  id="postal"
                  data-vega-form="postal"
                  label="Postal Code"
                  maxLength={10}
                  required={configurations.zipIsRequired}
                  value={account.postal || ""}
                  onVegaChange={(e) =>
                    setAccount({
                      type: "change",
                      prop: "postal",
                      value: e.detail as string,
                    })
                  }
                />
              </VegaGrid>
              <VegaRadioGroup
                label="Set this Payment as"
                id="paymentType"
                data-vega-form="paymentType"
                required={true}
                vegaFlexProp={{
                  direction: "row",
                }}
                value={paymentType}
                onVegaChange={(e) => setPaymentType(e.detail as string)}
              >
                <VegaRadio value="primary">Primary Payment Method</VegaRadio>
                <VegaRadio value="secondary">
                  Secondary Payment Method
                </VegaRadio>
              </VegaRadioGroup>
            </PageCard>
            <VegaFlex justifyContent="space-between">
              <VegaButton
                label="Cancel"
                variant="secondary"
                onVegaClick={() => close(false)}
              />
              <VegaFlex gap="size-8" justifyContent="end">
                <VegaButton
                  label="Back"
                  icon="fa-regular fa-chevron-left"
                  variant="secondary"
                  onVegaClick={() => setStep(0)}
                />
                <VegaButton
                  label="Add Payment Method"
                  variant="primary"
                  type="submit"
                />
              </VegaFlex>
            </VegaFlex>
          </VegaFlex>
        </VegaForm>
      ) : null}
      {current === 2 ? (
        <>
          {selectedAccount === PaymentOption.PinPad ||
          selectedAccount === PaymentOption.PinPadManual ? (
            <>
              {tokenStatus.status === TerminalActionStatus.InProgress ? (
                <CardSwipeProgress
                  onCancel={() => {
                    if (selectedTerminal) {
                      cancelToken(selectedTerminal);
                    }
                    setStep(0);
                  }}
                />
              ) : null}
              {tokenStatus.status === TerminalActionStatus.Success ? (
                <CardSwipeSuccess
                  onClose={() => {
                    // When customerId > 0, useToken automatically saves the token to the customer account
                    // Signal the parent to refresh accounts to show the newly added payment method
                    setNewToken(null, paymentType || "primary");
                    close(false);
                  }}
                />
              ) : null}
              {tokenStatus.status === TerminalActionStatus.Failed ||
              tokenStatus.status === TerminalActionStatus.Cancelled ? (
                <CardSwipeError
                  message={
                    tokenStatus.message ||
                    "That's on us. You may try again now or come back later."
                  }
                  onBack={() => setStep(0)}
                  onCancel={() => close(false)}
                  onTryAgain={() => {
                    if (selectedTerminal) {
                      startToken(selectedTerminal, {
                        processingMethod: "Credit",
                        payor: account,
                      });
                    }
                  }}
                />
              ) : null}
            </>
          ) : (
            <>
              {equals(progressState, ProgressState.InProgress) ? (
                <ModalCard
                  title="Adding new payment method..."
                  subTitle="Please stay on this screen while your changes are being saved."
                  icon={<VegaLoadingIndicator size="large" />}
                />
              ) : null}
              {equals(progressState, ProgressState.Succeeded) ? (
                <VegaFlex direction="col" gap="size-20">
                  <ModalCard
                    title="Success!"
                    subTitle="The account has been saved."
                    icon={<SuccessCircleCheck altText="Success" />}
                  />
                  <VegaFlex justifyContent="end" gap="size-12">
                    <VegaButton
                      label="Close"
                      variant="primary"
                      onVegaClick={() => {
                        setNewToken(accountToken.current, paymentType || "");
                        close(false);
                      }}
                    />
                  </VegaFlex>
                </VegaFlex>
              ) : null}
              {equals(progressState, ProgressState.Failed) ? (
                <VegaFlex direction="col" gap="size-20">
                  <ModalCard
                    title="Oops! We ran into a snag!"
                    subTitle={message}
                    icon={<FailedCircleX altText="Failed" />}
                  />
                  <VegaFlex justifyContent="space-between" gap="size-12">
                    <VegaButton
                      label="Cancel"
                      variant="secondary"
                      onVegaClick={() => close(false)}
                    />
                    <VegaFlex justifyContent="end" gap="size-12">
                      <VegaButton
                        id="AddPaymentMethod_Error_back"
                        label="Back"
                        variant="secondary"
                        onVegaClick={async () => {
                          setStep(1);
                          await formRef.current?.setValue(account);
                        }}
                        icon="fa-solid fa-chevron-left"
                      />
                      <VegaButton
                        id="AddPaymentMethod_Error_Tryagain"
                        label="Try Again"
                        variant="primary"
                        icon="fa-solid fa-rotate-right"
                        onVegaClick={async () => {
                          const data =
                            (await formRef.current?.getValue()) as IPaymentForm;
                          handleSubmit(data);
                        }}
                      />
                    </VegaFlex>
                  </VegaFlex>
                </VegaFlex>
              ) : null}
            </>
          )}
        </>
      ) : null}
    </VegaFlex>
  );
}
