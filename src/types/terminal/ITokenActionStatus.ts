import { PaymentMethod } from "../enums/PaymentMethod";
import { TerminalActionStatus } from "./enums/TransactionState";

export interface ITokenActionStatus {
  /**
   * The status of the action that has been invoked on the terminal
   */
  status: TerminalActionStatus;
  /**
   * If an error has occurred, this contains the details of that error
   */
  message?: string | null;
  /**
   * The payment method of the tokenized card
   */
  paymentMethod?: PaymentMethod;
}
