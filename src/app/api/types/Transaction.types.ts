import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ReversalCode } from "@/types/enums/ReversalCode";
import { ReversalType } from "@/types/enums/ReversalType";
import { TransactionType } from "@/types/enums/TransactionType";

export interface ITransactionSearchResponse {
  transactions: ITransaction[];
  nextPageToken: number | null;
  previousPageToken: number | null;
  rowsReturned: number;
}

export interface IAuthorization {
  authorizationTypeId: AuthorizationType;
  paymentMethodId: PaymentMethod;
  authCode: string;
  referenceNumber: string;
  gatewayBatchID: string;
  gatewayID: number;
  batchCloseDate: string | null;
  maskedAccountNumber: string;
  avsResultText: string | null;
  cvvResultText: string | null;
}

export interface IBillTransaction {
  billTypeName: string;
  iD1Label: string;
  iD1: string;
  iD2Label?: string;
  iD2?: string;
  iD3Label?: string;
  iD3?: string;
  iD4Label?: string;
  iD4?: string;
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

export interface ITransaction {
  application: number;
  createdByUserName: string;
  transaction_ID: number;
  originalTransaction_ID: number | null;
  transactionDate: string;
  transactionType_ID: TransactionType;
  amount: number;
  feeAmount: number;
  totalAmount: number;
  payorFirstName: string;
  payorLastName: string;
  payorMiddleName: string;
  payorAddress: string;
  payorCity: string;
  payorState: string;
  payorCountry: string;
  payorPostalCode: string;
  payorEmailAddress: string;
  payorPhoneNumber: string | null;
  payorPhoneNumberRegionCode: string | null;
  billTransactions: IBillTransaction[];
}

export interface ITransactionDetail extends ITransaction {
  netAmount: number;
  netFeeAmount: number;
  totalNetAmount: number;
  reversalCode: ReversalCode | null;
  authorizations: IAuthorization[];
  transactionEvents: ITransactionEvent[];
}

export interface GetReversalTypeResponse {
  isSuccessful: boolean;
  feeReversalType: ReversalType;
  reversalType: ReversalType;
  message?: string;
}

export interface ITransactionReversalResponse {
  transactionId: number;
  failedTransactionId: number | null;
}
