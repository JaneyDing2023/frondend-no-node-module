import { Application } from "./enums/Application";
import { AuthorizationType } from "./enums/AuthorizationTypes";
import { Gateway } from "./enums/Gateway";
import { PaymentMethod } from "./enums/PaymentMethod";
import { ReversalCode } from "./enums/ReversalCode";
import { ReversalType } from "./enums/ReversalType";
import { TransactionType } from "./enums/TransactionType";

export type TransactionSearchResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        transactions: SimpleTransaction[];
        nextPageToken: number | null;
        previousPageToken: number | null;
      }
    : {
        isSuccessful: TSuccess;
        nextPageToken: null;
        previousPageToken: null;
        message: string;
      };

export type TransactionDetailResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        transaction: ITransactionDetail;
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };

export type ReversalTypeResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      feeReversalType: ReversalType;
      reversalType: ReversalType;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export type TransactionReversalResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        transactionId: number;
        failedTransactionId: number | null;
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };

export type SimpleTransaction = Omit<
  ITransaction,
  "originalTransactionId" | "amount" | "feeAmount"
>;

export interface IAuthorization {
  authorizationType: AuthorizationType;
  paymentMethod: PaymentMethod;
  authCode: string;
  referenceNumber: string;
  gatewayBatchID: string;
  gateway: Gateway;
  batchCloseDate?: string | null;
  maskedAccountNumber: string;
  avsResultText: string | null;
  cvvResultText: string | null;
}

export interface IBillTransaction {
  billTypeName: string;
  id1Label: string;
  id1: string;
  id2Label?: string;
  id2?: string;
  id3Label?: string;
  id3?: string;
  id4Label?: string;
  id4?: string;
  amount: number;
  netAmount: number | null;
}

export interface ITransactionEvent {
  createDateUTC: string;
  elapsedTime: number;
  endpointUri: string;
  requestBody: string;
  responseBody: string | null;
  responseStatusCode: string | null;
  responseErrorMessage: string | null;
  isSuccessful: boolean;
}

export interface ITransactionEventDetail extends ITransactionEvent {
  index: number;
}

export interface ITransactionPayor {
  firstName: string;
  lastName: string;
  middleName: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  emailAddress: string;
  phoneNumber: string | null;
  phoneNumberRegionCode: string | null;
}

export interface ITransaction {
  application: Application;
  createdByUserName: string;
  transactionDate: string;
  transactionId: number;
  transactionType: TransactionType;
  amount: number;
  feeAmount: number;
  totalAmount: number;
  payorFirstName: string;
  payorMiddleName: string;
  payorLastName: string;
  billsCount: number;
}

export interface ITransactionDetail
  extends Omit<
    ITransaction,
    "payorFirstName" | "payorMiddleName" | "payorLastName" | "billsCount"
  > {
  originalTransactionId: number | null;
  netAmount: number;
  netFeeAmount: number;
  totalNetAmount: number;
  payor: ITransactionPayor;
  reversalCode: ReversalCode | null;
  billTransactions: IBillTransaction[];
  authorizations: IAuthorization[];
  transactionEvents: ITransactionEvent[];
}

export type TransactionReversalDetail = Omit<
  ITransactionDetail,
  | "application"
  | "createdByUserName"
  | "payor"
  | "transactionEvents"
  | "transactionDate"
>;
