import { TransactionErrorCode } from "./enums/TransactionErrorCode";

export interface ITerminalTransactionResult {
  CPCIndicator: string;
  Successful: boolean;
  TransactionId: number;
  ErrorCode: TransactionErrorCode;
  ErrorCodeDetails: string | null;
}
