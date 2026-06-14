import { IBill } from "../Bill.types";
import { IPayor } from "../IPayor";
import { ProcessingMethod } from "./ProcessingMethod";

export interface ITerminalPaymentAction {
  merchantName: string;
  payor?: IPayor;
  processingMethod?: ProcessingMethod;
  billTransactions: IBill[];
  orderId?: string;
  isTaxExempt?: boolean;
  purchaseOrder?: string;
  taxAmount?: number;
  isCardPresent: boolean;
  useManualCardEntry: boolean;
}
