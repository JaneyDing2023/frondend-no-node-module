"use client";

import { updateCpcData } from "@/app/api/CpcDataActions";
import { getCustomerAccounts } from "@/app/api/CustomerAccountActions";
import {
  getAchFeeAsync,
  getCreditFeeAsync,
  getSavedAccountFeeAsync,
} from "@/app/api/FeeActions";
import {
  makeAchPayment,
  makeCreditPayment,
  makeSavedAccountPayment,
} from "@/app/api/PaymentActions";
import {
  makeScheduledAchPayment,
  makeScheduledCreditPayment,
  makeScheduledSavedAccountPayment,
} from "@/app/api/ScheduledPaymentActions";
import PaymentMethodSelector from "@/components/Payment/PaymentMethodSelector/PaymentMethodSelector";
import { PinPadFormProps } from "@/components/Payment/PinPad/PinPad.types";
import EmailReceiptModal from "@/components/Payment/Receipt/Email/EmailReceiptModal";
import {
  getACHPayment,
  getCreditPayment,
  getSavedAccountPayment,
} from "@/helperFunctions/Payment";
import {
  getScheduledACHPayment,
  getScheduledCreditPayment,
  getScheduledSavedAccountPayment,
} from "@/helperFunctions/ScheduledPayment";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useTerminal, useTransaction } from "@/hooks/useTerminalHub";
import { useRouter } from "@/i18n/navigation";
import ReceiptProvider from "@/providers/ReceiptProvider";
import { BankInformation } from "@/types/BankInformation";
import { IBill } from "@/types/Bill.types";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { IPaymentForm } from "@/types/IPaymentForm";
import { IUpdateCpcDataRequest } from "@/types/IUpdateCpcDataRequest";
import { MakeAchPaymentRequest } from "@/types/MakeAchPaymentRequest";
import { MakeCreditPaymentRequest } from "@/types/MakeCreditPaymentRequest";
import { MakeSavedAccountPaymentRequest } from "@/types/MakeSavedAccountPaymentRequest";
import { MakeScheduledAchPaymentRequest } from "@/types/MakeScheduledAchPaymentRequest";
import { MakeScheduledCreditPaymentRequest } from "@/types/MakeScheduledCreditPaymentRequest";
import { MakeScheduledSavedAccountPaymentRequest } from "@/types/MakeScheduledSavedAccountPaymentRequest";
import { PaymentResponse } from "@/types/PaymentResponse";
import { ScheduledPaymentResponse } from "@/types/ScheduledPaymentResponse";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { TerminalActionStatus } from "@/types/terminal/enums/TransactionState";
import { VegaCountryCode, VegaNotify } from "@globalpayments/vega";
import {
  VegaAccordion,
  VegaBox,
  VegaButton,
  VegaButtonLink,
  VegaCard,
  VegaCheckbox,
  VegaDatePicker,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaInputPhoneNumber,
  VegaLoadingIndicator,
  VegaPopover,
} from "@globalpayments/vega-react";
import { addDays, format } from "date-fns";
import { useParams } from "next/navigation";
import {
  descend,
  equals,
  find,
  head,
  includes,
  map,
  not,
  pipe,
  prop,
  propEq,
  sort,
  sum,
} from "ramda";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CountryInputSelect from "../Common/CountryInputSelect";
import PageHeader from "../Common/PageHeader";
import StateInputSelect from "../Common/StateInputSelect";
import ScheduledPaymentFailedModal from "../ScheduledPayment/FailedModal/FailedModal";
import ScheduledPaymentProcessingModal from "../ScheduledPayment/ProcessingModal/ProcessingModal";
import ScheduledPaymentSuccessModal from "../ScheduledPayment/SuccessModal/SuccessModal";
import ACHPaymentEntry from "./ACHPaymentEntry";
import AchAuthorizationSelector from "./AchAuthorizationSelector";
import CardPresentSelector from "./CardPresentSelector";
import CpcDataFailedModal from "./CpcData/CpcDataFailedModal";
import CpcDataModal from "./CpcData/CpcDataModal";
import CpcDataProcessingModal from "./CpcData/CpcDataProcessingModal";
import CreditManualEntry from "./CreditManualEntry";
import FailedModal from "./FailedModal/FailedModal";
import ItemizedBill from "./ItemizedBill";
import { PaymentSummarySection } from "./PaymentSummary.types";
import PinPadProcessingModal from "./PinPadProcessingModal/PinPadProcessingModal";
import ProcessingModal from "./ProcessingModal/ProcessingModal";
import ReceiptModal from "./Receipt/ReceiptModal";
import SuccessModal from "./SuccessModal/SuccessModal";

const isPinPadPayment = (paymentAccountType: string) =>
  includes(paymentAccountType, ["PinPad", "PinPadManual"]);

const roundTotal = (num: number): number => {
  return Math.round(num * 100) / 100;
};

const getTotalAmount = pipe(
  map((bill: IBill) => Number(bill.customAmount || bill.amount || 0)),
  sum,
  roundTotal
);

const findPaymentAccountByNickName = (
  savedAccounts: ICustomerAccount[],
  nickname: string
) => find<ICustomerAccount>(propEq(nickname, "nickname"))(savedAccounts);

const defaultPaymentTypes = [
  PaymentOption.Credit.toLowerCase(),
  PaymentOption.ACH.toLowerCase(),
  PaymentOption.PinPad.toLowerCase(),
  PaymentOption.PinPadManual.toLowerCase(),
];

const getIsNotDefaultPaymentType = (paymentAccountType: string) =>
  find(
    (paymentType: string) =>
      not(equals(paymentAccountType.toLowerCase(), paymentType)),
    defaultPaymentTypes
  );

const isACHPaymentTypeSelected = (
  paymentAccountType: string,
  paymentAccountSelected: ICustomerAccount | undefined
) => {
  return (
    paymentAccountType === "ACH" ||
    (paymentAccountSelected &&
      paymentAccountSelected.tokenPaymentMethod == TokenPaymentMethod.ACH)
  );
};

const formatDate = (date: Date) => {
  return format(date, "MM-dd-yyyy");
};

export default function PaymentSummary({
  merchantName,
  merchantConfigurations,
}: {
  merchantName: string;
  merchantConfigurations: IMerchantPaymentConfiguration;
}) {
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();
  const [paymentFormData, setPaymentFormData] = useObjectReducer<IPaymentForm>(
    {} as IPaymentForm
  );
  const [paymentAccountType, setPaymentAccountType] = useState<string>(
    merchantConfigurations.defaultPaymentOption
  );
  const [calculatingFee, setCalculatingFee] = useState(false);
  const [convenienceFee, setConvenienceFee] = useState<number>();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>();
  const [cancelButtonIsDisabled, setCancelIsDisabled] = useState(false);
  const [payButtonIsDisabled, setPayIsDisabled] = useState(false);
  const [billData] = useBillTransactionData();
  const [customerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData
  );
  const [bankInformation, setBankInformation] = useState<BankInformation>();
  const [paymentResponse, setPaymentResponse] = useState<PaymentResponse>();
  const [scheduledPaymentResponse, setScheduledPaymentResponse] =
    useState<ScheduledPaymentResponse>();
  const [paymentSuccessOpen, setPaymentSuccessOpen] = useState(false);
  const [isCpcModalOpen, setIsCpcModalOpen] = useState(false);
  const [isCpcProcessingModalOpen, setIsCpcProcessingModalOpen] =
    useState(false);
  const [isCpcFailedModalOpen, setIsCpcFailedModalOpen] = useState(false);
  const [cpcRequestParams, setCpcRequestParams] = useState<
    IUpdateCpcDataRequest[]
  >([]);
  const [cpcRequest, setCpcRequest] = useState<IUpdateCpcDataRequest>(
    {} as IUpdateCpcDataRequest
  );
  const [cpcErrors, setCpcErrors] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const paymentFormRef = useRef<HTMLVegaFormElement>(null);
  const [failedPaymentMessage, setFailedPaymentMessage] = useState("");
  const [isFailedPaymentOpen, setFailedPaymentOpen] = useState(false);
  const [isEmailReceiptOpen, setEmailReceiptOpen] = useState(false);
  const [isScheduledPaymentProcessing, setIsScheduledPaymentProcessing] =
    useState(false);
  const [isFailedScheduledPaymentOpen, setFailedScheduledPaymentOpen] =
    useState(false);
  const [isScheduledPaymentSuccessOpen, setScheduledPaymentSuccessOpen] =
    useState(false);
  const [failedScheduledPaymentMessage, setFailedScheduledPaymentMessage] =
    useState("");
  const [isScheduledPayment, setIsScheduledPayment] = useState(false);
  const [futurePaymentDate, setFuturePaymentDate] = useState<string>(
    formatDate(new Date())
  );
  const [pinPadProcessingModalOpen, setPinPadProcessingModalOpen] =
    useState(false);
  const [selectedTerminal] = useTerminal();
  const [status, startPayment] = useTransaction();
  const [isCardPresent, setIsCardPresent] = useState(false);
  const [payor, setPinPadPayor] = useObjectReducer<PinPadFormProps>({
    payor: {
      address: customerData?.address,
      city: customerData?.city,
      country: customerData?.country,
      firstName: customerData?.firstName,
      lastName: customerData?.lastName,
      middleName: customerData?.middleName,
      postal: customerData?.postal,
      state: customerData?.state,
    },
    isCardPresent: true,
  });
  const [paymentAccounts, setPaymentAccounts] = useState<ICustomerAccount[]>(
    []
  );
  const [paymentAccountSelected, setPaymentAccountSelected] =
    useState<ICustomerAccount>();
  const [securityCodeRequired, setSecurityCodeRequired] = useState(true);
  const [loadingSavedAccounts, setLoadingSavedAccounts] = useState(false);
  const [accordionState, updateAccordionState] = useObjectReducer<
    Record<PropertyKey, boolean>
  >({
    [PaymentSummarySection.PaymentMethod]: true,
    [PaymentSummarySection.PaymentMethodInformation]: true,
    [PaymentSummarySection.CardPresent]: true,
    [PaymentSummarySection.BillingInformation]: true,
    [PaymentSummarySection.ContactInformation]: true,
    [PaymentSummarySection.ProcessDate]: true,
    [PaymentSummarySection.AuthorizationMethod]: true,
  });

  const maxFuturePaymentDate = useMemo(
    () =>
      formatDate(
        addDays(
          new Date(),
          merchantConfigurations.futureDatedPaymentsNumberOfDaysIntoFutureAllowed
        )
      ),
    [merchantConfigurations.futureDatedPaymentsNumberOfDaysIntoFutureAllowed]
  );
  const minFuturePaymentDate = useMemo(() => formatDate(new Date()), []);

  useEffect(() => {
    if (customerData?.customerId) {
      getSavedAccounts(merchantName, customerData?.customerId);
    } else {
      setPaymentAccounts([]);
    }
  }, [merchantName, customerData?.customerId]);

  useEffect(() => {
    if (merchantConfigurations.l2DataEnabled) {
      const bill = head(billData);

      const type = bill?.isTaxExempt
        ? "TAXEXEMPT"
        : bill?.isTaxExempt !== null && bill?.isTaxExempt !== undefined
          ? "SALESTAX"
          : undefined;

      setCpcRequest({
        taxAmount: bill?.taxAmount,
        purchaseOrder: bill?.purchaseOrder ?? "",
        isTaxExempt: type,
      });
    }
  }, [billData, merchantConfigurations.l2DataEnabled]);

  const getSavedAccounts = async (merchant: string, customerId: number) => {
    setLoadingSavedAccounts(true);
    const accounts = await getCustomerAccounts(merchant, customerId.toString());

    setPaymentAccounts(
      sort(
        descend(prop("isDefault")),
        accounts.isSuccessful
          ? accounts.achCustomerAccounts.concat(
              accounts.creditCardCustomerAccounts,
              accounts.debitCardCustomerAccounts
            )
          : []
      )
    );
    setLoadingSavedAccounts(false);
  };

  useEffect(() => {
    switch (status.status) {
      case TerminalActionStatus.Failed:
      case TerminalActionStatus.Cancelled:
        setPinPadProcessingModalOpen(false);
        setFailedPaymentMessage(
          status.message || "An unknown error has occurred. Please try again."
        );
        setFailedPaymentOpen(true);
        return;
      case TerminalActionStatus.Success:
        setPinPadProcessingModalOpen(false);
        setPaymentResponse({
          transactionId: status.transaction?.transactionId,
        } as PaymentResponse);
        setPaymentSuccessOpen(true);
    }
  }, [status]);

  const notify = (title: string, message: string) => {
    VegaNotify.open({
      title,
      duration: 0,
      message,
      type: "error",
    });
  };

  const submitCreditPayment = async (
    bills: IBill[],
    paymentForm: IPaymentForm | undefined
  ) => {
    setFailedPaymentMessage("");
    setFailedPaymentOpen(false);

    const creditPayment: MakeCreditPaymentRequest = getCreditPayment(
      paymentForm,
      convenienceFee,
      paymentMethod || PaymentMethod.Unassigned,
      bills,
      customerData
    );

    const result = await makeCreditPayment(creditPayment, merchantName);

    handlePaymentResponse(result);
  };

  const submitScheduledCreditPayment = async (
    bills: IBill[],
    paymentForm: IPaymentForm | undefined
  ) => {
    setFailedScheduledPaymentMessage("");
    setFailedScheduledPaymentOpen(false);

    const creditPayment: MakeScheduledCreditPaymentRequest =
      getScheduledCreditPayment(
        paymentForm,
        convenienceFee,
        paymentMethod || PaymentMethod.Unassigned,
        bills,
        customerData
      );

    const result = await makeScheduledCreditPayment(
      creditPayment,
      merchantName
    );

    setIsScheduledPaymentProcessing(false);
    handleScheduledPaymentResponse(result);
  };

  const submitAchPayment = async (
    bills: IBill[],
    paymentForm: IPaymentForm | undefined
  ) => {
    setFailedPaymentMessage("");
    setFailedPaymentOpen(false);

    const achPayment: MakeAchPaymentRequest = getACHPayment(
      paymentForm,
      convenienceFee,
      bills,
      customerData
    );

    const result = await makeAchPayment(achPayment, merchantName);

    handlePaymentResponse(result);
  };

  const submitScheduledAchPayment = async (
    bills: IBill[],
    paymentForm: IPaymentForm | undefined
  ) => {
    setFailedScheduledPaymentMessage("");
    setFailedScheduledPaymentOpen(false);

    const achPayment: MakeScheduledAchPaymentRequest = getScheduledACHPayment(
      paymentForm,
      convenienceFee,
      bills,
      customerData
    );

    const result = await makeScheduledAchPayment(achPayment, merchantName);

    setIsScheduledPaymentProcessing(false);
    handleScheduledPaymentResponse(result);
  };

  const submitSavedAccountPayment = async (
    bills: IBill[],
    paymentForm: IPaymentForm | undefined,
    savedAccount: ICustomerAccount
  ) => {
    setFailedPaymentMessage("");
    setFailedPaymentOpen(false);

    const savedAccountPayment: MakeSavedAccountPaymentRequest =
      getSavedAccountPayment(
        paymentForm,
        convenienceFee,
        paymentMethod || PaymentMethod.Unassigned,
        bills,
        savedAccount,
        customerData
      );

    const result = await makeSavedAccountPayment(
      savedAccountPayment,
      merchantName
    );

    handlePaymentResponse(result);
  };

  const submitScheduledSavedAccountPayment = async (
    bills: IBill[],
    paymentForm: IPaymentForm | undefined,
    savedAccount: ICustomerAccount
  ) => {
    setFailedScheduledPaymentMessage("");
    setFailedScheduledPaymentOpen(false);

    const scheduledPayment: MakeScheduledSavedAccountPaymentRequest =
      getScheduledSavedAccountPayment(
        paymentForm,
        convenienceFee,
        paymentMethod || PaymentMethod.Unassigned,
        bills,
        savedAccount,
        customerData
      );

    const result = await makeScheduledSavedAccountPayment(
      scheduledPayment,
      merchantName
    );

    setIsScheduledPaymentProcessing(false);
    handleScheduledPaymentResponse(result);
  };

  const handleScheduledPaymentResponse = async (
    scheduledPaymentResponse: ScheduledPaymentResponse
  ) => {
    if (scheduledPaymentResponse.isSuccessful) {
      setScheduledPaymentResponse(scheduledPaymentResponse);
      setScheduledPaymentSuccessOpen(true);
    } else {
      setFailedScheduledPaymentMessage(
        scheduledPaymentResponse.message || "Unknown error occurred"
      );
      setFailedScheduledPaymentOpen(true);
      setCancelIsDisabled(false);
    }
  };

  const handlePaymentResponse = async (paymentResponse: PaymentResponse) => {
    setIsPaymentProcessing(false);
    if (paymentResponse.isSuccessful) {
      setPaymentResponse(paymentResponse);

      if (
        includes(paymentResponse.cpcIndicator, ["B", "R", "S"]) &&
        merchantConfigurations.l2DataEnabled &&
        !cpcRequest.purchaseOrder
      ) {
        setIsCpcModalOpen(true);
      } else {
        setPaymentSuccessOpen(true);
      }
    } else {
      setFailedPaymentMessage(
        paymentResponse.message || "Unknown error occurred"
      );
      setFailedPaymentOpen(true);
      setCancelIsDisabled(false);
    }
  };

  const getCreditFee = async (cardNumber: string) => {
    const result = await getCreditFeeAsync(
      {
        cardNumber: cardNumber || "",
        baseAmount: getTotalAmount(billData),
        language: 1,
      },
      merchantName
    );

    if (!result.isSuccessful) {
      notify(
        "Error retrieving convenience fee",
        result.message || "Unknown error occurred"
      );
    } else {
      setConvenienceFee(result.convenienceFee);
      setPaymentMethod(result.paymentMethod);
    }
  };

  const getAchFee = async (routingNumber: string) => {
    const result = await getAchFeeAsync(
      {
        routingNumber: routingNumber || "",
        baseAmount: getTotalAmount(billData),
        language: 1,
      },
      merchantName
    );

    if (!result.isSuccessful) {
      notify(
        "Error retrieving convenience fee",
        result.message || "Unknown error occurred"
      );
    } else {
      setConvenienceFee(result.convenienceFee);
      setPaymentMethod(result.paymentMethod);
      setBankInformation(result.bankInformation);
    }
  };

  const getSavedAccountFee = useCallback(
    async (account: ICustomerAccount) => {
      if (
        billData &&
        billData.length > 0 &&
        merchantConfigurations.chargeConvenienceFee
      ) {
        setCalculatingFee(true);
        setPayIsDisabled(true);
        const result = await getSavedAccountFeeAsync(
          {
            paymentMethod: account.paymentMethod,
            baseAmount: getTotalAmount(billData),
            language: 1,
          },
          merchantName
        );

        if (result.isSuccessful) {
          setConvenienceFee(result.convenienceFee);
        } else {
          setConvenienceFee(undefined);
          notify(
            "Error retrieving convenience fee",
            result.message || "Unknown error occurred"
          );
        }
        setPayIsDisabled(false);
        setCalculatingFee(false);
      }
    },
    [billData, merchantConfigurations.chargeConvenienceFee, merchantName]
  );

  const getConvenienceFeeRequest = async (isCreditPayment: boolean) => {
    if (merchantConfigurations.chargeConvenienceFee || !isCreditPayment) {
      setCalculatingFee(true);
      setPayIsDisabled(true);

      const paymentForm =
        await paymentFormRef.current?.getValue<IPaymentForm>();

      if (paymentForm?.creditCardNumber || paymentForm?.routingNumber) {
        if (isCreditPayment) {
          await getCreditFee(paymentForm.creditCardNumber);
        } else {
          await getAchFee(paymentForm.routingNumber);
        }
      }

      setPayIsDisabled(false);
      setCalculatingFee(false);
    }
  };

  const onSubmit = async () => {
    if (not(isPinPadPayment(paymentAccountType))) {
      setCancelIsDisabled(true);

      if (isScheduledPayment) {
        setIsScheduledPaymentProcessing(true);
      } else {
        setIsPaymentProcessing(true);
      }
    }

    const bills: IBill[] = billData.map((bill) => ({
      ...bill,
      billType: bill.billType || "",
      id1: bill.id1 || "",
      id2: bill.id2 || "",
      id3: bill.id3 || "",
      id4: bill.id4 || "",
      amount: bill.amount || "0",
    }));

    const paymentForm = await paymentFormRef.current?.getValue<IPaymentForm>();

    if (paymentForm) {
      paymentForm.isCardPresent = isCardPresent;
    }

    let savedAccount: ICustomerAccount | undefined;

    const isNotDefaultPaymentType = getIsNotDefaultPaymentType(
      paymentAccountType.toLowerCase()
    );

    if (isNotDefaultPaymentType && customerData?.customerId) {
      savedAccount = findPaymentAccountByNickName(
        paymentAccounts,
        paymentAccountType
      );
    }

    const paymentType = savedAccount
      ? savedAccount.accountType
      : paymentAccountType;

    if (savedAccount) {
      if (isScheduledPayment) {
        await submitScheduledSavedAccountPayment(
          bills,
          paymentForm,
          savedAccount
        );
        return;
      } else {
        await submitSavedAccountPayment(bills, paymentForm, savedAccount);
        return;
      }
    }

    switch (paymentType.toLowerCase()) {
      case PaymentOption.Credit.toLowerCase(): {
        if (isScheduledPayment) {
          await submitScheduledCreditPayment(bills, paymentForm);
        } else {
          await submitCreditPayment(bills, paymentForm);
        }
        break;
      }
      case PaymentOption.ACH.toLowerCase(): {
        if (isScheduledPayment) {
          await submitScheduledAchPayment(bills, paymentForm);
        } else {
          await submitAchPayment(bills, paymentForm);
        }
        break;
      }
      case PaymentOption.PinPad.toLowerCase():
      case PaymentOption.PinPadManual.toLowerCase():
        handlePinPadSubmit();
    }
  };

  const handlePinPadSubmit = () => {
    if (selectedTerminal) {
      setPinPadProcessingModalOpen(true);
      startPayment(selectedTerminal, {
        ...payor,
        billTransactions: billData.map((bill) => ({
          ...bill,
          billType: bill.billType || "",
          identifier1: bill.id1 || "",
          identifier2: bill.id2 || "",
          identifier3: bill.id3 || "",
          identifier4: bill.id4 || "",
          amount: (bill.customAmount || bill.amount || 0).toString(),
        })),
        merchantName,
        processingMethod: "Credit",
        useManualCardEntry: paymentAccountType === "PinPadManual",
      });
    } else {
      notify(
        "Payment Failed",
        "You have not selected an active terminal on which to process a payment."
      );
    }
  };

  const onPaymentAccountChanged = useCallback(
    async (paymentAccount: string) => {
      const savedAccount = findPaymentAccountByNickName(
        paymentAccounts,
        paymentAccount
      );
      setPaymentAccountSelected(savedAccount);
      setPaymentAccountType(paymentAccount);
      setConvenienceFee(undefined);
      setBankInformation(undefined);

      if (savedAccount) {
        getSavedAccountFee(savedAccount);
      }

      const hasCard = paymentAccount === "PinPadManual";

      setPaymentFormData({
        type: "reset",
        partial: {
          isCardPresent: hasCard,
          firstName: savedAccount?.firstName ?? customerData?.firstName,
          middleName: savedAccount?.middleName ?? customerData?.middleName,
          lastName: savedAccount?.lastName ?? customerData?.lastName,
          address: savedAccount?.address ?? customerData?.address,
          city: savedAccount?.city ?? customerData?.city,
          state: savedAccount?.state ?? customerData?.state,
          postal: savedAccount?.postal ?? customerData?.postal,
          country: savedAccount?.country ?? customerData?.country,
          email: savedAccount?.email ?? customerData?.email,
          mobilePhone: customerData?.mobilePhone,
          phone: savedAccount?.phone ?? customerData?.phone,
          phoneCountry:
            savedAccount?.phoneCountry ?? customerData?.phoneCountry,
        },
      });
      const formValues = await paymentFormRef.current?.getValue<IPaymentForm>();
      paymentFormRef.current?.reset({
        ...formValues,
        isCardPresent: hasCard,
      });
      setIsCardPresent(hasCard);
    },
    [paymentAccounts, setPaymentFormData]
  );

  const handleTryAgain = () => {
    if (isPinPadPayment(paymentAccountType)) {
      setFailedPaymentMessage("");
      setFailedPaymentOpen(false);
      handlePinPadSubmit();
    } else {
      if (isScheduledPayment) {
        setFailedScheduledPaymentMessage("");
        setFailedScheduledPaymentOpen(false);
      } else {
        setFailedPaymentMessage("");
        setFailedPaymentOpen(false);
      }

      setTimeout(() => {
        onSubmit();
      }, 100);
    }
  };

  const handleOnBack = () => {
    if (isScheduledPayment) {
      setFailedScheduledPaymentOpen(false);
    } else {
      setFailedPaymentOpen(false);
    }
  };

  const handleEmailReceiptClicked = () => {
    setReceiptOpen(false);
    setEmailReceiptOpen(true);
  };

  const saveAccountCheckbox = useRef(
    <VegaCheckbox
      id="saveAccountInMyAccountWallet"
      data-vega-form="saveAccountInMyAccountWallet"
      checked={paymentFormData.saveAccountInMyAccountWallet}
    >
      Save payment info to this customer&apos;s saved accounts
    </VegaCheckbox>
  );

  const getItemizedBillButtonIdText = () => {
    let text = "";
    text += merchantConfigurations.isAcceptingBlindPayments
      ? "Blind_"
      : "BillLookup_";
    text += merchantConfigurations.multipleBillPaymentsAllowed
      ? "Multi"
      : "Single";
    return text;
  };

  const submitCpcData = async (requestParams: IUpdateCpcDataRequest[]) => {
    setIsCpcProcessingModalOpen(true);

    const promises = requestParams.map((p) => updateCpcData(merchantName, p));

    const results = await Promise.allSettled(promises);

    const failures = results
      .map((result, index) => {
        if (result.status === "rejected") {
          return {
            failed: true,
            index,
            message: `Error: ${result.reason || "Unknown error occurred"}`,
          };
        } else if (!result.value.isSuccessful) {
          return {
            failed: true,
            index,
            message: result.value.message,
          };
        }
        return { failed: false, index };
      })
      .filter((x) => x.failed);

    if (failures.length > 0) {
      setCpcRequestParams(failures.map((x) => requestParams[x!.index]));
      setCpcErrors(failures.map((x) => x?.message).join(","));
      setIsCpcFailedModalOpen(true);
      setIsCpcProcessingModalOpen(false);
    } else {
      setIsCpcProcessingModalOpen(false);
      setPaymentSuccessOpen(true);
    }
  };

  return (
    <VegaFlex direction="col" gap="size-32">
      <PageHeader
        textPrimary="Payment Summary"
        textSecondary="View an itemized bill, and manually or automatically enter customer info."
      />
      <VegaForm
        ref={paymentFormRef}
        data-vega-form="paymentSummaryForm"
        onVegaFormSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <VegaFlex gap="size-32" alignItems="start">
          <VegaFlex direction="col" gap="size-32" flex={2}>
            <VegaAccordion
              accordionTitle="Select Payment Method"
              expand={accordionState[PaymentSummarySection.PaymentMethod]}
              onVegaExpand={(e) =>
                updateAccordionState({
                  type: "change",
                  prop: PaymentSummarySection.PaymentMethod,
                  value: e.detail,
                })
              }
            >
              <div slot="content">
                {loadingSavedAccounts ? (
                  <VegaFlex justifyContent="center">
                    <VegaLoadingIndicator size="default" label="Loading" />
                  </VegaFlex>
                ) : (
                  <PaymentMethodSelector
                    amount={getTotalAmount(billData)}
                    paymentAccounts={paymentAccounts}
                    customerId={customerData?.customerId}
                    merchantConfigurations={merchantConfigurations}
                    onPaymentMethodChange={onPaymentAccountChanged}
                    updateConvenienceFee={getSavedAccountFee}
                    mode="Payment"
                  />
                )}
              </div>
            </VegaAccordion>
            {paymentAccountType === "Credit" ? (
              <>
                <VegaAccordion
                  accordionTitle="Select Card State"
                  expand={accordionState[PaymentSummarySection.CardPresent]}
                  onVegaExpand={(e) =>
                    updateAccordionState({
                      type: "change",
                      prop: PaymentSummarySection.CardPresent,
                      value: e.detail,
                    })
                  }
                >
                  <div slot="content">
                    <CardPresentSelector
                      paymentDataUpdater={setPaymentFormData}
                      onSecurityCodeRequiredChange={async (value: boolean) => {
                        if (value) {
                          const formValues =
                            await paymentFormRef.current?.getValue<IPaymentForm>();

                          paymentFormRef.current?.reset({
                            ...formValues,
                            securityCode: "",
                          });
                        }

                        setSecurityCodeRequired(!value);
                        setIsCardPresent(value);
                      }}
                    />
                  </div>
                </VegaAccordion>
                <VegaAccordion
                  accordionTitle="Enter Payment Method Information"
                  expand={
                    accordionState[
                      PaymentSummarySection.PaymentMethodInformation
                    ]
                  }
                  onVegaExpand={(e) =>
                    updateAccordionState({
                      type: "change",
                      prop: PaymentSummarySection.PaymentMethodInformation,
                      value: e.detail,
                    })
                  }
                >
                  <div slot="content">
                    <CreditManualEntry
                      paymentData={paymentFormData}
                      paymentDataUpdater={setPaymentFormData}
                      merchantConfigurations={merchantConfigurations}
                      creditCardOnBlurHandler={() => {
                        getConvenienceFeeRequest(true);
                      }}
                      saveAccountCheckbox={
                        customerData &&
                        merchantConfigurations.tokenizationIsAllowed
                          ? saveAccountCheckbox.current
                          : null
                      }
                      securityCodeRequired={securityCodeRequired}
                    />
                  </div>
                </VegaAccordion>
              </>
            ) : null}
            {paymentAccountType === "ACH" ? (
              <>
                <VegaAccordion
                  accordionTitle="Choose Authorization Method"
                  expand={
                    accordionState[PaymentSummarySection.AuthorizationMethod]
                  }
                  onVegaExpand={(e) =>
                    updateAccordionState({
                      type: "change",
                      prop: PaymentSummarySection.AuthorizationMethod,
                      value: e.detail,
                    })
                  }
                >
                  <div slot="content">
                    <AchAuthorizationSelector
                      paymentDataUpdater={setPaymentFormData}
                    />
                  </div>
                </VegaAccordion>
                <VegaAccordion
                  accordionTitle="Enter Payment Method Information"
                  expand={
                    accordionState[
                      PaymentSummarySection.PaymentMethodInformation
                    ]
                  }
                  onVegaExpand={(e) =>
                    updateAccordionState({
                      type: "change",
                      prop: PaymentSummarySection.PaymentMethodInformation,
                      value: e.detail,
                    })
                  }
                >
                  <div slot="content">
                    <ACHPaymentEntry
                      paymentData={paymentFormData}
                      paymentDataUpdater={setPaymentFormData}
                      routingNumberOnBlurHandler={() => {
                        getConvenienceFeeRequest(false);
                      }}
                      bankInformation={bankInformation}
                      onlyAllowChecking={
                        merchantConfigurations.onlyAllowChecking
                      }
                      saveAccountCheckbox={
                        customerData &&
                        merchantConfigurations.tokenizationIsAllowed
                          ? saveAccountCheckbox.current
                          : null
                      }
                    />
                  </div>
                </VegaAccordion>
              </>
            ) : null}
            {not(isPinPadPayment(paymentAccountType)) ? (
              <>
                <VegaAccordion
                  accordionTitle="Enter Billing Information"
                  expand={
                    accordionState[PaymentSummarySection.BillingInformation]
                  }
                  onVegaExpand={(e) =>
                    updateAccordionState({
                      type: "change",
                      prop: PaymentSummarySection.BillingInformation,
                      value: e.detail,
                    })
                  }
                >
                  <div slot="content">
                    <VegaGrid column={3} gap="size-16">
                      <VegaInput
                        id="firstName"
                        data-vega-form="firstName"
                        label="First Name"
                        maxLength={50}
                        required={merchantConfigurations.firstNameIsRequired}
                        value={paymentFormData.firstName ?? ""}
                        onVegaChange={(e) =>
                          setPaymentFormData({
                            type: "change",
                            prop: "firstName",
                            value: e.detail,
                          })
                        }
                      />
                      <VegaInput
                        id="middleName"
                        data-vega-form="middleName"
                        label="Middle Name"
                        maxLength={50}
                        required={merchantConfigurations.middleNameIsRequired}
                        value={paymentFormData.middleName ?? ""}
                        onVegaChange={(e) =>
                          setPaymentFormData({
                            type: "change",
                            prop: "middleName",
                            value: e.detail,
                          })
                        }
                      />
                      <VegaInput
                        id="lastName"
                        data-vega-form="lastName"
                        label="Last Name"
                        maxLength={50}
                        required={merchantConfigurations.lastNameIsRequired}
                        value={paymentFormData.lastName ?? ""}
                        onVegaChange={(e) =>
                          setPaymentFormData({
                            type: "change",
                            prop: "lastName",
                            value: e.detail,
                          })
                        }
                      />
                      <VegaBox gridColumn="1 / span 3">
                        <VegaInput
                          id="address"
                          data-vega-form="address"
                          label="Address"
                          maxLength={100}
                          required={merchantConfigurations.addressIsRequired}
                          value={paymentFormData.address ?? ""}
                          onVegaChange={(e) =>
                            setPaymentFormData({
                              type: "change",
                              prop: "address",
                              value: e.detail,
                            })
                          }
                        />
                      </VegaBox>
                      <VegaInput
                        id="city"
                        data-vega-form="city"
                        label="City"
                        maxLength={50}
                        required={merchantConfigurations.cityIsRequired}
                        value={paymentFormData.city ?? ""}
                        onVegaChange={(e) =>
                          setPaymentFormData({
                            type: "change",
                            prop: "city",
                            value: e.detail,
                          })
                        }
                      />

                      <StateInputSelect
                        isResettable={true}
                        defaultValue={paymentFormData?.state || ""}
                        country={paymentFormData.country || "US"}
                        updater={setPaymentFormData}
                        required={merchantConfigurations.stateIsRequired}
                      />

                      <VegaInput
                        id="postal"
                        data-vega-form="postal"
                        label="Postal Code"
                        maxLength={10}
                        required={merchantConfigurations.zipIsRequired}
                        value={paymentFormData.postal ?? ""}
                        onVegaChange={(e) =>
                          setPaymentFormData({
                            type: "change",
                            prop: "postal",
                            value: e.detail,
                          })
                        }
                      />
                      <VegaBox gridColumn="1 / span 3">
                        <CountryInputSelect
                          isResettable={true}
                          updater={setPaymentFormData}
                          defaultValue={paymentFormData?.country || "US"}
                        />
                      </VegaBox>
                    </VegaGrid>
                  </div>
                </VegaAccordion>
                <VegaAccordion
                  expand={
                    accordionState[PaymentSummarySection.ContactInformation]
                  }
                  onVegaExpand={(e) =>
                    updateAccordionState({
                      type: "change",
                      prop: PaymentSummarySection.ContactInformation,
                      value: e.detail,
                    })
                  }
                >
                  <div slot="title">
                    <VegaFlex gap="size-8" alignItems="center">
                      <VegaFont color="text-primary" variant="font-h5">
                        Enter Contact Information
                      </VegaFont>
                      <VegaPopover placement="right">
                        <VegaButtonLink
                          icon="fa-regular fa-circle-info"
                          size="large"
                          slot="popover-content"
                        />
                        <VegaFlex gap="size-4" direction="col" slot="popover">
                          <VegaFont
                            color="text-primary"
                            variant="font-field-label-sm-em"
                          >
                            Why do we need contact information?
                          </VegaFont>
                          <VegaFont
                            color="text-primary"
                            variant="font-field-label-sm"
                          >
                            In case of payment failure or other errors, we will
                            contact the customer with the info provided.
                          </VegaFont>
                        </VegaFlex>
                      </VegaPopover>
                    </VegaFlex>
                  </div>
                  <div slot="content">
                    <VegaGrid column={2} gap="size-16">
                      <VegaBox gridColumn="span 2">
                        <VegaInput
                          id="email"
                          data-vega-form="email"
                          label="Email Address"
                          maxLength={100}
                          type="email"
                          required={merchantConfigurations.emailIsRequired}
                          value={paymentFormData.email ?? ""}
                          onVegaChange={(e) =>
                            setPaymentFormData({
                              type: "change",
                              prop: "email",
                              value: e.detail,
                            })
                          }
                        />
                      </VegaBox>
                      <VegaInputPhoneNumber
                        data-vega-form="mobilePhone"
                        required={
                          merchantConfigurations.mobilePhoneNumberIsRequired
                        }
                        emptyValueEnabled={true}
                        id="mobilePhone"
                        label="Mobile Phone Number"
                        countryCode="US"
                        value={paymentFormData?.mobilePhone || ""}
                        placeholder="(999) 999-9999"
                        onVegaChange={(e) => {
                          setPaymentFormData({
                            type: "change",
                            prop: "mobilePhone",
                            value: e.detail,
                          });
                        }}
                      />
                      <VegaInputPhoneNumber
                        data-vega-form="phone"
                        required={merchantConfigurations.phoneNumberIsRequired}
                        emptyValueEnabled={true}
                        id="phone"
                        label="Alternate Phone Number"
                        countryCode={
                          (paymentFormData?.phoneCountry as VegaCountryCode) ||
                          "US"
                        }
                        value={paymentFormData?.phone || ""}
                        placeholder="(999) 999-9999"
                        onVegaCountryChange={(e) => {
                          setPaymentFormData({
                            type: "change",
                            prop: "phoneCountry",
                            value: e.detail.countryCode,
                          });
                        }}
                        onVegaChange={(e) => {
                          setPaymentFormData({
                            type: "change",
                            prop: "phone",
                            value: e.detail,
                          });
                        }}
                      />
                    </VegaGrid>
                  </div>
                </VegaAccordion>
                {merchantConfigurations.futureDatedPaymentsAllowed ? (
                  <VegaAccordion
                    accordionTitle="Select Payment Process Date"
                    expand={accordionState[PaymentSummarySection.ProcessDate]}
                    onVegaExpand={(e) =>
                      updateAccordionState({
                        type: "change",
                        prop: PaymentSummarySection.ProcessDate,
                        value: e.detail,
                      })
                    }
                  >
                    <div slot="content">
                      <VegaDatePicker
                        id="futurePaymentDate"
                        data-vega-form="futurePaymentDate"
                        label={merchantConfigurations.futureDatedPaymentLabel}
                        mode="single"
                        format="MM-DD-YYYY"
                        minDate={minFuturePaymentDate}
                        maxDate={maxFuturePaymentDate}
                        value={futurePaymentDate}
                        onVegaChange={(e) => {
                          setFuturePaymentDate(e.detail as string);
                          setIsScheduledPayment(
                            not(
                              equals(e.detail as string, formatDate(new Date()))
                            )
                          );
                        }}
                      />
                    </div>
                  </VegaAccordion>
                ) : null}
              </>
            ) : (
              <>
                {paymentAccountType === "PinPadManual" ? (
                  <>
                    <VegaAccordion
                      accordionTitle="Select Card State"
                      expand={accordionState[PaymentSummarySection.CardPresent]}
                      onVegaExpand={(e) =>
                        updateAccordionState({
                          type: "change",
                          prop: PaymentSummarySection.CardPresent,
                          value: e.detail,
                        })
                      }
                    >
                      <div slot="content">
                        <CardPresentSelector
                          paymentDataUpdater={setPaymentFormData}
                        />
                      </div>
                    </VegaAccordion>
                  </>
                ) : null}
                <VegaAccordion
                  accordionTitle="Enter Billing Information"
                  expand={
                    accordionState[
                      PaymentSummarySection.PaymentMethodInformation
                    ]
                  }
                  onVegaExpand={(e) =>
                    updateAccordionState({
                      type: "change",
                      prop: PaymentSummarySection.PaymentMethodInformation,
                      value: e.detail,
                    })
                  }
                >
                  <div slot="content">
                    <VegaFlex direction="col" gap="size-16">
                      {paymentAccountType === "PinPadManual" ? (
                        <VegaFlex direction="row" gap="size-16">
                          <VegaInput
                            id="firstName"
                            data-vega-form="firstName"
                            label="First Name"
                            maxLength={50}
                            required={
                              merchantConfigurations.firstNameIsRequired
                            }
                            value={payor.payor?.firstName ?? ""}
                            onVegaChange={(e) =>
                              setPinPadPayor({
                                type: "change",
                                prop: "payor",
                                value: { ...payor.payor, firstName: e.detail },
                              })
                            }
                          />
                          <VegaInput
                            id="lastName"
                            data-vega-form="lastName"
                            label="Last Name"
                            maxLength={50}
                            required={merchantConfigurations.lastNameIsRequired}
                            value={payor.payor?.lastName ?? ""}
                            onVegaChange={(e) =>
                              setPinPadPayor({
                                type: "change",
                                prop: "payor",
                                value: { ...payor.payor, lastName: e.detail },
                              })
                            }
                          />
                        </VegaFlex>
                      ) : null}
                      <VegaGrid column={5} gap="size-16">
                        <VegaBox gridColumn="span 3">
                          <VegaInput
                            id="address"
                            data-vega-form="address"
                            label="Address"
                            maxLength={100}
                            required={merchantConfigurations.addressIsRequired}
                            value={paymentFormData.address ?? ""}
                            onVegaChange={(e) =>
                              setPaymentFormData({
                                type: "change",
                                prop: "address",
                                value: e.detail,
                              })
                            }
                          />
                        </VegaBox>
                        <VegaBox gridColumn="span 2">
                          <VegaInput
                            id="postal"
                            data-vega-form="postal"
                            label="Postal Code"
                            maxLength={10}
                            required={merchantConfigurations.zipIsRequired}
                            value={paymentFormData.postal ?? ""}
                            onVegaChange={(e) =>
                              setPaymentFormData({
                                type: "change",
                                prop: "postal",
                                value: e.detail,
                              })
                            }
                          />
                        </VegaBox>
                      </VegaGrid>
                    </VegaFlex>
                  </div>
                </VegaAccordion>
              </>
            )}
          </VegaFlex>
          <VegaFlex direction="col" gap="size-32" flex={1}>
            <ItemizedBill
              payButtonDisabled={payButtonIsDisabled}
              cancelButtonDisabled={cancelButtonIsDisabled}
              amount={getTotalAmount(billData)}
              chargeConvenienceFee={merchantConfigurations.chargeConvenienceFee}
              convenienceFeeAmount={convenienceFee}
              convenienceFeeLabel={merchantConfigurations.convenienceFeeLabel}
              submitPaymentButtonText={
                calculatingFee
                  ? "Waiting"
                  : `${isScheduledPayment ? "Schedule" : "Submit"} Payment`
              }
              buttonIdText={getItemizedBillButtonIdText()}
            />
            {isACHPaymentTypeSelected(
              paymentAccountType,
              paymentAccountSelected
            ) ? (
              <VegaCard padding="size-32">
                <VegaFont variant="font-field-label">
                  By clicking &quot;
                  {`${isScheduledPayment ? "Schedule" : "Submit"} Payment`}
                  &quot;, I confirm that this payment was authorized over the
                  telephone by the account holder AND that I have the
                  appropriate recording of the telephone call to provide for
                  proof of authorization.
                </VegaFont>
              </VegaCard>
            ) : null}
          </VegaFlex>
        </VegaFlex>
      </VegaForm>
      <ProcessingModal open={isPaymentProcessing} />
      <ReceiptProvider>
        <ReceiptModal
          open={receiptOpen}
          merchantName={merchantName}
          transactionId={paymentResponse?.transactionId}
          setReceiptOpen={handleEmailReceiptClicked}
        />
        {isEmailReceiptOpen ? (
          <EmailReceiptModal
            open={isEmailReceiptOpen}
            onCancel={() => {
              setReceiptOpen(true);
              setEmailReceiptOpen(false);
              return true;
            }}
            type="Payment"
            transactionId={paymentResponse?.transactionId || 0}
            successFooter={
              <VegaFlex gap="size-12" justifyContent="end">
                <VegaButton
                  variant="secondary"
                  icon="fa-solid fa-chevron-left"
                  label="Back to Receipt"
                  onVegaClick={() => {
                    setEmailReceiptOpen(false);
                  }}
                />
                <VegaButton
                  label="Exit to Dashboard"
                  onVegaClick={() => {
                    push(`/${params.merchant}/transactions`);
                  }}
                  variant="primary"
                />
              </VegaFlex>
            }
            successSubHeader="You will now return to the dashboard."
          />
        ) : null}
      </ReceiptProvider>
      <SuccessModal
        open={paymentSuccessOpen}
        paymentResponse={paymentResponse}
        onNext={() => {
          setReceiptOpen(true);
        }}
      />
      <FailedModal
        open={isFailedPaymentOpen}
        message={failedPaymentMessage}
        onTryAgain={handleTryAgain}
        onBack={handleOnBack}
      />
      <CpcDataProcessingModal open={isCpcProcessingModalOpen} />
      <CpcDataFailedModal
        open={isCpcFailedModalOpen}
        errors={cpcErrors}
        onSkip={() => {
          setPaymentSuccessOpen(true);
          setIsCpcFailedModalOpen(false);
        }}
        onBack={() => {
          setIsCpcFailedModalOpen(false);
          setIsCpcModalOpen(true);
        }}
        onTryAgain={() => submitCpcData(cpcRequestParams)}
      />
      {isCpcModalOpen ? (
        <CpcDataModal
          open={isCpcModalOpen}
          submit={(requestParams) => {
            submitCpcData(requestParams);
            setCpcRequestParams(requestParams);
          }}
          cpcData={cpcRequest}
          setCpcData={setCpcRequest}
          onSkip={() => {
            setIsCpcModalOpen(false);
            setPaymentSuccessOpen(true);
          }}
          paymentResponse={paymentResponse}
        />
      ) : null}
      {merchantConfigurations.futureDatedPaymentsAllowed ? (
        <>
          <ScheduledPaymentProcessingModal
            open={isScheduledPaymentProcessing}
          />
          <ScheduledPaymentFailedModal
            open={isFailedScheduledPaymentOpen}
            message={failedScheduledPaymentMessage}
            onTryAgain={handleTryAgain}
            onBack={handleOnBack}
          />
          <ScheduledPaymentSuccessModal
            open={isScheduledPaymentSuccessOpen}
            futurePaymentDate={futurePaymentDate}
            scheduledPaymentResponse={scheduledPaymentResponse}
          />
        </>
      ) : null}
      <PinPadProcessingModal
        status={status}
        open={pinPadProcessingModalOpen}
        onClose={() => setPinPadProcessingModalOpen(false)}
      />
    </VegaFlex>
  );
}
