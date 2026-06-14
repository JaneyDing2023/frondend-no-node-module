import { Application } from "./enums/Application";
import { PaymentMethod } from "./enums/PaymentMethod";
import { IName } from "./IName";
import { IBillTransaction, ITransactionPayor } from "./Transaction.types";

export interface IFutureDatedTransactionSearchDetail extends Omit<
  IName,
  "business"
> {
  application: Application;
  futureDatedTransactionId: number;
  transactionDateUtc: string;
  amount: number;
  feeAmount?: number;
  isSuccessful: boolean;
  attempts: number;
  isCancelled: boolean;
  transactionType: string;
  billCount: number;
}

export interface IFutureDatedTransaction extends Omit<
  IFutureDatedTransactionSearchDetail,
  "billCount"
> {
  createdDateUtc: string;
  createdBy: string;
  errors: string | null;
  transactionId: number | null;
  updateDateUtc: string;
  bills: IFutureDatedBillTransaction[];
  payor: ITransactionPayor & { business: string | null };
  account: {
    accountLastFour: string;
    achAccountType: string | null;
    achDepositType: string | null;
    expirationMonth: string | null;
    expirationYear: string | null;
    paymentMethod: PaymentMethod;
  };
}

export interface IFutureDatedBillTransaction extends IBillTransaction {
  id: number; //unique identifier for the bill transaction
  amountLabel: string | null;
  amountIsDropDown: boolean | null;
  amountSelectionList: string | null;
}

export interface IFutureDatedTransactionHistory {
  id: number;
  actionDateTimeUtc: string;
  actionDescription: string;
  previousValue: string;
  newValue: string;
  userName: string;
}

export interface IFutureDatedTransactionSearchResult {
  value: IFutureDatedTransactionSearchDetail[];
}

export type FutureDatedTransactionSearchResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        transactions: IFutureDatedTransactionSearchDetail[];
        totalCount: number;
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };

export type FutureDatedTransactionResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        transaction: IFutureDatedTransaction;
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };

export type FutureDatedTransactionHistoryResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        futureDatedTransactionId: number;
        history: IFutureDatedTransactionHistory[];
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };

export interface IUpdateFutureDatedTransactionRequest {
  Amount: number;
  FeeAmount: number;
  TransactionDateUTC: string;
  AccountToken_ID?: number;
  FutureDatedBillTransactions: {
    FutureDatedBillTransaction_ID: number;
    Amount: number;
  }[];
}
