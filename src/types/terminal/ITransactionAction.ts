import { TerminalActionStatus } from "./enums/TransactionState";
import { ITransactionResult } from "./ITransactionResult";
import { TransactionErrorCode } from "./enums/TransactionErrorCode";

export interface ITransactionAction {
  /**
   * The Corporate Card Indicator. If a commercial card was specified in the request, this field will contain the commercial card response indicator returned by the issuer.
   * Note: If a value other than '0' or null is returned with in this field, the client may obtain additional information from the card holder and provide it to the gateway via a CreditCPCEdit before this transaction is closed in order to qualify for Level II interchange rates.
   */
  readonly cpcIndicator?: string;
  /**
   * The error code to indicate what happened in the event of an error
   */
  readonly errorCode?: TransactionErrorCode;
  /**
   * The details of the error if applicable
   */
  readonly message?: string | null;
  /**
   * The status of the action that has been invoked on the terminal
   */
  readonly status: TerminalActionStatus;
  /**
   * The transaction details, will only be present if the action is successful
   */
  readonly transaction?: ITransactionResult;
}
