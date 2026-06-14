"use client";
import { getSavedAccountFeeAsync } from "@/app/api/FeeActions";
import { updateFutureDatedTransaction } from "@/app/api/FutureDatedPaymentActions";
import { tokenizePaymentMethod } from "@/app/api/TokenActions";
import { AmountIdentifier } from "@/components/AmountIdentifier/AmountIdentifier";
import ContentPage from "@/components/Common/ContentPage/ContentPage";
import CurrencyFormat from "@/components/Common/CurrencyFormat";
import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import PaymentMethodInfoBox from "@/components/Payment/PaymentMethodSelector/PaymentMethodInfoBox";
import PaymentMethodSelector from "@/components/Payment/PaymentMethodSelector/PaymentMethodSelector";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import {
  IMerchantPaymentConfiguration,
  MerchantConfigurationResult,
} from "@/types/configurations";
import { AchStandardEntryClass } from "@/types/enums/AchStandardEntryClass";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { ProgressState } from "@/types/enums/ProgressState";
import {
  FutureDatedTransactionResponse,
  IFutureDatedTransaction,
} from "@/types/FutureDatedTransaction.types";
import { IPaymentForm } from "@/types/IPaymentForm";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import {
  IAchTokenizationRequest,
  ICreditTokenizationRequest,
  TokenizationRequest,
} from "@/types/Tokenization.types";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaBanner,
  VegaButton,
  VegaCard,
  VegaDatePicker,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaIcon,
  VegaLoadingIndicator,
  VegaProgressTracker,
  VegaTable,
  VegaTableBody,
  VegaTableCell,
  VegaTableHead,
  VegaTableHeadCell,
  VegaTableHeadRow,
  VegaTableRow,
} from "@globalpayments/vega-react";
import { addDays, format } from "date-fns";
import { useParams } from "next/navigation";
import { equals, isEmpty, isNotNil, map, not, pipe, sum, update } from "ramda";
import { use, useRef, useState } from "react";
import AchEntry from "./AchEntry";
import CreditCardEntry from "./CreditCardEntry";
import {
  IEditFutureDatedTransactionForm,
  IFutureDatedBill,
} from "./EditFutureDatedTransactionContent.types";
import EditFutureDatedTransactionProcessingModal from "./EditFutureDatedTransactionProcessingModal";
import PaymentMethodInfo from "./PaymentMethodInfo";
import PaymentMethodInfoLoading from "./PaymentMethodInfoLoading";

const steps = ["Date & Amount", "Payment Method", "Review", "Saving Changes"];

const getTotalAmount = pipe(
  map((bill: IFutureDatedBill) =>
    isNaN(Number(bill.amount))
      ? Number(bill.customAmount) || 0
      : Number(bill.amount)
  ),
  sum
) as (bills: IFutureDatedBill[]) => number;

const formatDate = (date: Date) => {
  return format(date, "MM-dd-yyyy");
};

export default function EditFutureDatedTransactionContent({
  paymentRequest,
  configRequest,
}: {
  paymentRequest: Promise<FutureDatedTransactionResponse>;
  configRequest: Promise<
    MerchantConfigurationResult<IMerchantPaymentConfiguration>
  >;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const params = useParams<TransactionRoute>();
  const { push, back } = useRouter();

  const futureDatedPayment = use(paymentRequest);
  const paymentConfig = use(configRequest);

  const errorMessages = useConcatNonEmptyString([
    futureDatedPayment.isSuccessful ? "" : futureDatedPayment.message,
    paymentConfig.isSuccessful ? "" : paymentConfig.message,
  ]);

  const [transaction, setTransaction] = useObjectReducer(
    futureDatedPayment.isSuccessful
      ? futureDatedPayment.transaction
      : ({} as IFutureDatedTransaction)
  );

  const [stepOne, setStepOne] =
    useObjectReducer<IEditFutureDatedTransactionForm>({
      transactionDateUtc: transaction.transactionDateUtc,
      bills: transaction.bills.map((bill) => ({
        ...bill,
        amount: bill.amountIsDropDown
          ? bill.amountSelectionList
              ?.split("|")
              .includes(bill.amount.toString())
            ? bill.amount.toString()
            : "Custom"
          : bill.amount.toString(),
        customAmount: bill.amountIsDropDown ? bill.amount.toString() : "",
      })),
    });

  const [paymentData, setPaymentData] = useObjectReducer({} as IPaymentForm);
  const [paymentOption, setPaymentOption] = useState<PaymentOption>();
  const [paymentMethodInvalid, setPaymentMethodInvalid] = useState(false);
  const [currentStep, completedSteps, setCurrentStep, setAllComplete] =
    useProgressStepTracker(steps);
  const [calculatingFee, setCalculatingFee] = useState(false);
  const [reviewError, setReviewError] = useState(false);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [processingModalOpen, setProcessingModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    "Unknown error occured while saving changes."
  );
  const newTokenId = useRef<number>(null);

  if (paymentConfig.isSuccessful) {
    const maxFuturePaymentDate = paymentConfig.isSuccessful
      ? formatDate(
          addDays(
            new Date(),
            paymentConfig.merchantConfigValues
              .futureDatedPaymentsNumberOfDaysIntoFutureAllowed
          )
        )
      : undefined;
    const minFuturePaymentDate = formatDate(addDays(new Date(), 1));

    const createTokenizationRequest = (
      paymentOption: PaymentOption,
      paymentData: IPaymentForm
    ): TokenizationRequest => {
      if (equals(paymentOption, PaymentOption.Credit)) {
        const [month = "0", year = "0"] = (
          paymentData.expirationDate || ""
        ).split("/");
        return {
          cardNumber: paymentData.creditCardNumber,
          expirationMonth: month,
          expirationYear: year,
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

    const handleSubmitReviewPayment = async () => {
      if ((transaction.account && !paymentMethodInvalid) || paymentOption) {
        setCurrentStep(2);
        setCalculatingFee(true);

        let paymentMethodForFee =
          transaction.account?.paymentMethod ?? PaymentMethod.Unassigned;

        if (
          paymentOption &&
          (equals(paymentOption, PaymentOption.Credit) ||
            equals(paymentOption, PaymentOption.ACH))
        ) {
          const request = createTokenizationRequest(paymentOption, paymentData);
          const tokenizedResponse = await tokenizePaymentMethod(
            request,
            params.merchant
          );

          if (!tokenizedResponse?.isSuccessful) {
            VegaNotify.open({
              title: "Error Tokenizing Payment Method",
              duration: 0,
              message:
                tokenizedResponse?.message ??
                "There was an error while tokenizing the payment method, please try again.",
              type: "error",
            });
            setCalculatingFee(false);
            setReviewError(true);
            return;
          }
          setReviewError(false);
          if (tokenizedResponse?.paymentMethod) {
            paymentMethodForFee = tokenizedResponse.paymentMethod;
          }
          newTokenId.current = tokenizedResponse.tokenId;
        }

        const [month = "0", year = "0"] = (
          paymentData.expirationDate || ""
        ).split("/");

        if (
          !transaction.feeAmount &&
          paymentMethodForFee &&
          paymentConfig.merchantConfigValues.chargeConvenienceFee
        ) {
          const feeResponse = await getSavedAccountFeeAsync(
            {
              paymentMethod: paymentMethodForFee,
              baseAmount: transaction.amount,
              language: 1,
            },
            params.merchant
          );

          if (feeResponse.isSuccessful) {
            setReviewError(false);
            if (not(isEmpty(paymentData))) {
              setTransaction({
                type: "evolve",
                partial: {
                  ...transaction,
                  feeAmount: feeResponse.convenienceFee,
                  account: {
                    accountLastFour: equals(paymentOption, PaymentOption.ACH)
                      ? paymentData.accountNumber.toString().slice(-4)
                      : paymentData.creditCardNumber.slice(-4),
                    achAccountType: paymentData.accountType ?? "",
                    achDepositType: paymentData.accountType ?? "",
                    expirationMonth: month ?? "",
                    expirationYear: year ?? "",
                    paymentMethod: paymentMethodForFee,
                  },
                },
              });
            } else {
              setTransaction({
                type: "evolve",
                partial: {
                  ...transaction,
                  feeAmount: feeResponse.convenienceFee,
                },
              });
            }
          } else {
            setReviewError(true);
            VegaNotify.open({
              title: "Error Calculating fee",
              duration: 0,
              message:
                "There was an error while calculating the convenience  fee, please try again.",
              type: "error",
            });
          }
        } else if (!paymentConfig.merchantConfigValues.chargeConvenienceFee) {
          if (paymentData) {
            setTransaction({
              type: "evolve",
              partial: {
                ...transaction,
                feeAmount: 0,
                account: {
                  accountLastFour:
                    transaction.account?.accountLastFour ??
                    (equals(paymentOption, PaymentOption.ACH)
                      ? paymentData.accountNumber.toString().slice(-4)
                      : paymentData.creditCardNumber.slice(-4)),
                  achAccountType:
                    transaction.account?.achAccountType ??
                    paymentData.accountType ??
                    "",
                  achDepositType:
                    transaction.account?.achAccountType ??
                    paymentData.accountType ??
                    "",
                  expirationMonth:
                    transaction.account?.expirationMonth ?? month ?? "",
                  expirationYear:
                    transaction.account?.expirationYear ?? year ?? "",
                  paymentMethod:
                    transaction.account?.paymentMethod ?? paymentMethodForFee,
                },
              },
            });
          } else {
            setTransaction({
              type: "change",
              prop: "feeAmount",
              value: 0,
            });
          }
        }
      }
      setCalculatingFee(false);
    };

    const updateBillAmount = (
      value: string,
      idx: number,
      prop: "amount" | "customAmount"
    ) => {
      setStepOne({
        type: "evolve",
        partial: {
          bills: update(
            idx,
            { ...stepOne.bills[idx], [prop]: value || "0" },
            stepOne.bills
          ),
        },
      });

      setTransaction({
        type: "change",
        prop: "feeAmount",
        value: undefined,
      });
    };

    const saveChanges = async () => {
      setProcessingModalOpen(true);
      setProgressState(ProgressState.InProgress);
      const request = {
        Amount: transaction.amount,
        FeeAmount: transaction.feeAmount ?? 0,
        TransactionDateUTC: new Date(
          transaction.transactionDateUtc
        ).toISOString(),
        ...(newTokenId.current && { AccountToken_ID: newTokenId.current }),
        FutureDatedBillTransactions: stepOne.bills.map(
          (x: IFutureDatedBill) => ({
            FutureDatedBillTransaction_ID: x.id,
            Amount: parseFloat(
              isNaN(Number(x.amount))
                ? (x.customAmount?.toString() ?? "0")
                : x.amount.toString()
            ),
          })
        ),
      };

      const result = await updateFutureDatedTransaction(
        transaction.futureDatedTransactionId,
        params.merchant,
        request
      );

      if (result.isSuccessful) {
        setProgressState(ProgressState.Succeeded);
      } else {
        setProgressState(ProgressState.Failed);
        if (result.message) {
          setErrorMessage(result.message);
        }
      }

      setAllComplete();
    };

    return (
      <ContentPage
        header="Edit Future Dated Payment"
        subHeader="Edit a future dated payment and take actions."
        onBackClick={() => {
          setLoadingIndicator(true, "Loading Details...");
          push(
            `/${params.merchant}/transactions/futuredated/${params.id}/details`
          );
        }}
        buttonToolTip="Return to transaction details page."
      >
        {futureDatedPayment.isSuccessful ? (
          <VegaCard padding="size-24" variant="border">
            <VegaFlex direction="col" gap="size-20">
              <VegaProgressTracker
                steps={steps}
                completedSteps={completedSteps}
                current={currentStep}
                canClickStep={false}
                direction="horizontal"
              />
              {equals(currentStep, 0) ? (
                <>
                  <VegaCard padding="size-24" variant="border">
                    <VegaFlex direction="col" gap="size-16">
                      <VegaFont variant="font-h5">Date Scheduled</VegaFont>
                      <VegaDatePicker
                        label="Will Process On"
                        mode="single"
                        format="MM-DD-YYYY"
                        value={stepOne.transactionDateUtc}
                        maxDate={maxFuturePaymentDate}
                        minDate={minFuturePaymentDate}
                        onVegaChange={(e) => {
                          setStepOne({
                            type: "change",
                            prop: "transactionDateUtc",
                            value: e.detail as string,
                          });
                        }}
                      />
                    </VegaFlex>
                  </VegaCard>
                  <VegaBanner
                    content="Adjusting the amount could influence the fee amount and the payment method, depending on the limits established by the merchant."
                    type="info"
                    showCloseButton={false}
                  />
                  <VegaCard padding="size-24" variant="border">
                    <VegaFlex direction="col" gap="size-16">
                      <VegaFlex direction="col">
                        <VegaFont variant="font-h5">Amount Due</VegaFont>
                        <VegaFont variant="font-field-label-sm">
                          Ensure all details are correct before changing the
                          amount due.
                        </VegaFont>
                      </VegaFlex>
                      {stepOne.bills.map((t, idx) => (
                        <AmountIdentifier
                          key={idx}
                          value={t.amount.toString()}
                          customValue={t.customAmount?.toString() || ""}
                          identifier={{
                            dropdownList: t.amountSelectionList || "",
                            label: `[${t.billTypeName}] [${t.id1}] ${t.amountLabel}`,
                            isRequired: true,
                            isDropdown: t.amountIsDropDown || false,
                          }}
                          vegaFormId="amount"
                          onVegaChange={(value) => {
                            updateBillAmount(value, idx, "amount");
                          }}
                          onCustomAmountVegaChange={(value) => {
                            updateBillAmount(value, idx, "customAmount");
                          }}
                        />
                      ))}
                    </VegaFlex>
                  </VegaCard>
                  <VegaFlex direction="row" justifyContent="end" gap="size-12">
                    <VegaButton
                      label="Next"
                      icon="fas fa-chevron-right"
                      iconAlign="right"
                      onVegaClick={() => {
                        setTransaction({
                          type: "evolve",
                          partial: {
                            amount: getTotalAmount(stepOne.bills),
                            bills: stepOne.bills.map((x) => ({
                              ...x,
                              amount: Number(x.amount),
                            })),
                            transactionDateUtc: stepOne.transactionDateUtc,
                          },
                        });
                        setPaymentOption(undefined);
                        setCurrentStep(1);
                      }}
                    />
                  </VegaFlex>
                </>
              ) : null}
              {equals(currentStep, 1) ? (
                <VegaForm
                  onVegaFormSubmit={() => {
                    handleSubmitReviewPayment();
                  }}
                >
                  <VegaFlex direction="col" gap="size-16">
                    <VegaCard padding="size-24" variant="border">
                      <VegaFlex direction="col" gap="size-16">
                        <VegaFlex direction="col">
                          <VegaFont variant="font-h5">Payment Method</VegaFont>
                          <VegaFont variant="font-field-label-sm">
                            Use the payment method on file, or remove it if you
                            need a different method of payment.
                          </VegaFont>
                        </VegaFlex>
                        <VegaBanner
                          content="Changing your payment method could affect both fee and total amount."
                          type="info"
                          showCloseButton={false}
                        />
                        {transaction.account && isEmpty(paymentData) ? (
                          <PaymentMethodInfoBox
                            setInvalid={setPaymentMethodInvalid}
                            transaction={transaction}
                            merchantConfigs={paymentConfig.merchantConfigValues}
                            amount={transaction.amount}
                            onDelete={() => {
                              setTransaction({
                                type: "evolve",
                                partial: {
                                  ...transaction,
                                  account: undefined,
                                  feeAmount: undefined,
                                },
                              });
                              setPaymentMethodInvalid(false);
                            }}
                          />
                        ) : (
                          <>
                            <VegaFlex direction="col" gap="size-16">
                              <PaymentMethodSelector
                                merchantConfigurations={
                                  paymentConfig.merchantConfigValues
                                }
                                selectedOption={paymentOption}
                                mode="Tokenization"
                                amount={transaction.amount}
                                paymentAccounts={[]}
                                onPaymentMethodChange={(val) => {
                                  setPaymentOption(val as PaymentOption);
                                  setPaymentData({ type: "empty" });
                                }}
                              />
                              {not(equals(paymentOption, "")) ? (
                                <VegaCard
                                  backgroundColor="bg-page"
                                  variant="border"
                                  padding="size-24"
                                >
                                  <VegaFlex direction="col" gap="size-16">
                                    <VegaFont variant="font-h6">
                                      Enter Account Information
                                    </VegaFont>
                                    {equals(paymentOption, "ACH") ? (
                                      <VegaFlex direction="col" gap="size-24">
                                        <AchEntry
                                          firstNameRequired={
                                            paymentConfig.merchantConfigValues
                                              .firstNameIsRequired
                                          }
                                          paymentData={paymentData}
                                          onlyAllowChecking={
                                            paymentConfig.merchantConfigValues
                                              .onlyAllowChecking
                                          }
                                          setPaymentData={setPaymentData}
                                        />
                                      </VegaFlex>
                                    ) : null}
                                    {equals(paymentOption, "Credit") ? (
                                      <VegaFlex direction="col" gap="size-16">
                                        <CreditCardEntry
                                          creditCardOnBlurHandler={() => {}}
                                          paymentDataUpdater={setPaymentData}
                                          paymentData={paymentData}
                                          americanExpressIsAccepted={
                                            paymentConfig.merchantConfigValues
                                              .americanExpressIsAccepted
                                          }
                                          discoverIsAccepted={
                                            paymentConfig.merchantConfigValues
                                              .discoverIsAccepted
                                          }
                                          masterCardIsAccepted={
                                            paymentConfig.merchantConfigValues
                                              .masterCardIsAccepted
                                          }
                                          visaIsAccepted={
                                            paymentConfig.merchantConfigValues
                                              .visaIsAccepted
                                          }
                                        />
                                      </VegaFlex>
                                    ) : null}
                                  </VegaFlex>
                                </VegaCard>
                              ) : null}
                            </VegaFlex>
                          </>
                        )}
                      </VegaFlex>
                    </VegaCard>
                    <VegaFlex
                      direction="row"
                      justifyContent="end"
                      gap="size-12"
                    >
                      <VegaButton
                        label="Back"
                        variant="secondary"
                        icon="fas fa-chevron-left"
                        iconAlign="left"
                        onVegaClick={() => {
                          setCurrentStep(0);
                          setPaymentData({ type: "empty" });
                        }}
                      />
                      <VegaButton
                        label="Next"
                        type="submit"
                        icon="fas fa-chevron-right"
                        iconAlign="right"
                      />
                    </VegaFlex>
                  </VegaFlex>
                </VegaForm>
              ) : null}
              {equals(currentStep, 2) ? (
                <>
                  <VegaFlex direction="col" gap="size-20">
                    <VegaCard
                      padding="size-24"
                      backgroundColor="bg-secondary"
                      variant="border"
                    >
                      <VegaFlex direction="col" gap="size-16">
                        <VegaFlex direction="col">
                          <VegaFont variant="font-h5">Review</VegaFont>
                          <VegaFont variant="font-field-label-sm">
                            Review the recent changes and fee associated with
                            it.
                          </VegaFont>
                        </VegaFlex>
                        <VegaCard
                          backgroundColor="bg-primary"
                          padding={{ x: "size-24", y: "size-16" }}
                          variant="border"
                        >
                          <VegaFlex direction="col" gap="size-8">
                            <VegaFont variant="font-h6">
                              Payment Processing Date
                            </VegaFont>
                            <VegaFlex direction="row" gap="size-8">
                              <VegaIcon
                                size="size-24"
                                icon="fal fa-calendar-clock"
                                color="text-sidebar-link-hover"
                              />
                              <VegaFont variant="font-field-value">
                                {formatDate(
                                  new Date(transaction.transactionDateUtc)
                                )}
                              </VegaFont>
                            </VegaFlex>
                          </VegaFlex>
                        </VegaCard>
                        <VegaCard variant="border" padding="size-24">
                          <VegaFlex direction="col" gap="size-8">
                            <VegaFont variant="font-h6">
                              Payment Method
                            </VegaFont>
                            {!transaction.account ? (
                              <PaymentMethodInfoLoading />
                            ) : (
                              <PaymentMethodInfo
                                paymentMethod={
                                  transaction.account.paymentMethod
                                }
                                expiration={`${transaction.account.expirationMonth}/${transaction.account.expirationYear}`}
                                lastFour={transaction.account.accountLastFour}
                              />
                            )}
                          </VegaFlex>
                        </VegaCard>
                        <VegaCard padding="size-24" variant="border">
                          <VegaTable
                            columnDivider={false}
                            rowDivider={true}
                            striped={true}
                          >
                            <VegaTableHead>
                              <VegaTableHeadRow>
                                <VegaTableHeadCell />
                                <VegaTableHeadCell textAlign="right">
                                  Old
                                </VegaTableHeadCell>
                                <VegaTableHeadCell textAlign="right">
                                  New
                                </VegaTableHeadCell>
                              </VegaTableHeadRow>
                            </VegaTableHead>
                            <VegaTableBody>
                              <VegaTableRow rowKey="baseAmt">
                                <VegaTableCell>
                                  <VegaFont variant="font-field-label-sm">
                                    Base Amount
                                  </VegaFont>
                                </VegaTableCell>
                                <VegaTableCell textAlign="right">
                                  <VegaFont variant="font-btn-label-sm">
                                    <CurrencyFormat
                                      input={
                                        futureDatedPayment.transaction.amount
                                      }
                                    />
                                  </VegaFont>
                                </VegaTableCell>
                                <VegaTableCell textAlign="right">
                                  <VegaFont variant="font-btn-label-sm">
                                    <CurrencyFormat
                                      input={transaction.amount}
                                    />
                                  </VegaFont>
                                </VegaTableCell>
                              </VegaTableRow>
                              <VegaTableRow rowKey="feeAmt">
                                <VegaTableCell>
                                  <VegaFont variant="font-field-label-sm">
                                    Fee Amount
                                  </VegaFont>
                                </VegaTableCell>
                                <VegaTableCell textAlign="right">
                                  <VegaFont variant="font-btn-label-sm">
                                    <CurrencyFormat
                                      input={
                                        futureDatedPayment.transaction
                                          .feeAmount ?? 0
                                      }
                                    />
                                  </VegaFont>
                                </VegaTableCell>
                                <VegaTableCell textAlign="right">
                                  <VegaFont variant="font-btn-label-sm">
                                    {isNotNil(transaction.feeAmount) ? (
                                      <CurrencyFormat
                                        input={transaction.feeAmount}
                                      />
                                    ) : (
                                      <VegaLoadingIndicator size="small" />
                                    )}
                                  </VegaFont>
                                </VegaTableCell>
                              </VegaTableRow>
                              <VegaTableRow rowKey="totalAmt">
                                <VegaTableCell>
                                  <VegaFont variant="font-field-label-sm">
                                    Total Amount
                                  </VegaFont>
                                </VegaTableCell>
                                <VegaTableCell textAlign="right">
                                  <VegaFont variant="font-btn-label-sm">
                                    <CurrencyFormat
                                      input={
                                        futureDatedPayment.transaction
                                          .feeAmount ??
                                        0 +
                                          futureDatedPayment.transaction.amount
                                      }
                                    />
                                  </VegaFont>
                                </VegaTableCell>
                                <VegaTableCell textAlign="right">
                                  <VegaFont variant="font-btn-label-sm">
                                    {isNotNil(transaction.feeAmount) ? (
                                      <CurrencyFormat
                                        input={
                                          transaction.feeAmount +
                                          transaction.amount
                                        }
                                      />
                                    ) : (
                                      <VegaLoadingIndicator size="small" />
                                    )}
                                  </VegaFont>
                                </VegaTableCell>
                              </VegaTableRow>
                            </VegaTableBody>
                          </VegaTable>
                        </VegaCard>
                      </VegaFlex>
                    </VegaCard>
                    <VegaFlex direction="row" gap="size-8" justifyContent="end">
                      <VegaButton
                        label="Back"
                        variant="secondary"
                        icon="fas fa-chevron-left"
                        disabled={
                          calculatingFee && isNotNil(transaction.feeAmount)
                        }
                        iconAlign="left"
                        onVegaClick={() => {
                          setCurrentStep(1);
                        }}
                      />
                      <VegaButton
                        label="Save Changes"
                        disabled={calculatingFee || reviewError}
                        onVegaClick={() => {
                          saveChanges();
                        }}
                      />
                    </VegaFlex>
                  </VegaFlex>
                </>
              ) : null}
            </VegaFlex>
          </VegaCard>
        ) : null}
        {processingModalOpen ? (
          <EditFutureDatedTransactionProcessingModal
            open={processingModalOpen}
            errorText={errorMessage}
            progressState={progressState}
            onTryAgain={saveChanges}
          />
        ) : null}
      </ContentPage>
    );
  } else {
    return (
      <ErrorCard
        headerSlot={
          <PageHeader
            textPrimary="Payment Accounts"
            textSecondary="Edit, delete payment methods, or indicate customer's primary payment method."
          />
        }
        message={errorMessages}
        onClose={back}
      />
    );
  }
}
