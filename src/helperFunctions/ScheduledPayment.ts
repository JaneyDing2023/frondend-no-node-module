import { IBill } from "@/types/Bill.types";
import { AchStandardEntryClass } from "@/types/enums/AchStandardEntryClass";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { IPaymentForm } from "@/types/IPaymentForm";
import { AchPayment } from "@/types/MakeAchPaymentRequest";
import { CreditPayment } from "@/types/MakeCreditPaymentRequest";
import { SavedAccountPayment } from "@/types/MakeSavedAccountPaymentRequest";
import { MakeScheduledAchPaymentRequest } from "@/types/MakeScheduledAchPaymentRequest";
import { MakeScheduledCreditPaymentRequest } from "@/types/MakeScheduledCreditPaymentRequest";
import { MakeScheduledSavedAccountPaymentRequest } from "@/types/MakeScheduledSavedAccountPaymentRequest";
import { set } from "date-fns";
import { map, pick } from "ramda";

function removeTimestamp(inputDate: Date) {
  return set(inputDate, {
    hours: 0,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });
}

export function getScheduledCreditPayment(
  paymentForm: IPaymentForm | undefined,
  convenienceFee: number | undefined,
  paymentMethod: PaymentMethod,
  bills: IBill[],
  customerData?: ICustomer | null
): MakeScheduledCreditPaymentRequest {
  const [month = "0", year = "0"] = (paymentForm?.expirationDate || "").split(
    "/"
  );
  const creditPayment: CreditPayment = {
    nameOnAccount: paymentForm?.nameOnAccount || "",
    cardNumber: paymentForm?.creditCardNumber || "",
    expirationMonth: Number(month),
    expirationYear: Number(year),
    cvc: paymentForm?.securityCode || "",
    isCardPresent: paymentForm?.isCardPresent || false,
    firstName: paymentForm?.firstName || "",
    middleName: paymentForm?.middleName || "",
    lastName: paymentForm?.lastName || "",
    address: paymentForm?.address || "",
    country: paymentForm?.country || "",
    state: paymentForm?.state || "",
    city: paymentForm?.city || "",
    postal: paymentForm?.postal || "",
    convenienceFee: convenienceFee || 0,
    phone: paymentForm?.mobilePhone || paymentForm?.phone || "",
    phoneCountry:
      customerData?.mobilePhoneCountry ??
      customerData?.phoneCountry ??
      (paymentForm?.country || ""),
    email: paymentForm?.email || "",
    paymentMethod,
    saveAccountInMyAccountWallet: paymentForm?.saveAccountInMyAccountWallet,
  };

  const request: MakeScheduledCreditPaymentRequest = {
    bills: map(
      pick([
        "billType",
        "id1",
        "id2",
        "id3",
        "id4",
        "amount",
        "customAmount",
        "purchaseOrder",
        "taxAmount",
        "isTaxExempt",
      ]),
      bills
    ),
    account: creditPayment,
    futurePaymentDate: paymentForm?.futurePaymentDate
      ? removeTimestamp(paymentForm?.futurePaymentDate).toJSON()
      : "",
    merchantCustomerID: customerData?.merchantCustomerId || "",
  };

  return request;
}

export function getScheduledACHPayment(
  paymentForm: IPaymentForm | undefined,
  convenienceFee: number | undefined,
  bills: IBill[],
  customerData?: ICustomer | null
): MakeScheduledAchPaymentRequest {
  const achPayment: AchPayment = {
    accountType: paymentForm?.accountType || "",
    routingNumber: paymentForm?.routingNumber || "",
    accountNumber: paymentForm?.accountNumber?.toString() || "",
    confirmAccountNumber: paymentForm?.confirmAccountNumber?.toString() || "",
    sendEmailOnACHReturn: false,
    nameOnAccount: paymentForm?.nameOnAccount || "",
    firstName: paymentForm?.firstName || "",
    middleName: paymentForm?.middleName || "",
    lastName: paymentForm?.lastName || "",
    address: paymentForm?.address || "",
    country: paymentForm?.country || "",
    state: paymentForm?.state || "",
    city: paymentForm?.city || "",
    postal: paymentForm?.postal || "",
    convenienceFee: convenienceFee || 0,
    phone: paymentForm?.mobilePhone || paymentForm?.phone || "",
    phoneCountry:
      customerData?.mobilePhoneCountry ??
      customerData?.phoneCountry ??
      (paymentForm?.country || ""),
    email: paymentForm?.email || "",
    paymentMethod: PaymentMethod.ACH,
    saveAccountInMyAccountWallet: paymentForm?.saveAccountInMyAccountWallet,
    achStandardEntryClass: AchStandardEntryClass.PPD,
  };

  const request: MakeScheduledAchPaymentRequest = {
    bills: map(
      pick([
        "billType",
        "id1",
        "id2",
        "id3",
        "id4",
        "amount",
        "customAmount",
        "purchaseOrder",
        "taxAmount",
        "isTaxExempt",
      ]),
      bills
    ),
    account: achPayment,
    futurePaymentDate: paymentForm?.futurePaymentDate
      ? removeTimestamp(paymentForm?.futurePaymentDate).toJSON()
      : "",
    merchantCustomerID: customerData?.merchantCustomerId || "",
  };

  return request;
}

export function getScheduledSavedAccountPayment(
  paymentForm: IPaymentForm | undefined,
  convenienceFee: number | undefined,
  paymentMethod: PaymentMethod,
  bills: IBill[],
  savedAccount: ICustomerAccount,
  customerData?: ICustomer | null
): MakeScheduledSavedAccountPaymentRequest {
  const savedAccountPayment: SavedAccountPayment = {
    customerAccountName: savedAccount.nickname,
    sendEmailOnAchReturn: false,
    nameOnAccount: savedAccount.nameOnAccount || "",
    firstName: savedAccount?.firstName || paymentForm?.firstName || "",
    middleName: savedAccount?.middleName || paymentForm?.middleName || "",
    lastName: savedAccount?.lastName || paymentForm?.lastName || "",
    address: savedAccount?.address || paymentForm?.address || "",
    country: savedAccount?.country || paymentForm?.country || "",
    state: savedAccount?.state || paymentForm?.state || "",
    city: savedAccount?.city || paymentForm?.city || "",
    postal: savedAccount?.postal || paymentForm?.postal || "",
    convenienceFee: convenienceFee || 0,
    phone: savedAccount?.phone || paymentForm?.mobilePhone || "",
    phoneCountry:
      customerData?.mobilePhoneCountry ??
      customerData?.phoneCountry ??
      (paymentForm?.country || ""),
    email:
      paymentForm?.email || savedAccount.email || customerData?.email || "",
    paymentMethod,
    saveAccountInMyAccountWallet: false,
  };

  const request: MakeScheduledSavedAccountPaymentRequest = {
    bills: map(
      pick([
        "billType",
        "id1",
        "id2",
        "id3",
        "id4",
        "amount",
        "customAmount",
        "purchaseOrder",
        "taxAmount",
        "isTaxExempt",
      ]),
      bills
    ),
    account: savedAccountPayment,
    futurePaymentDate: paymentForm?.futurePaymentDate
      ? removeTimestamp(paymentForm?.futurePaymentDate).toJSON()
      : "",
    merchantCustomerID: customerData?.merchantCustomerId || "",
  };

  return request;
}
