
export interface IUpdateCpcDataRequest extends ICpcData {
  gatewayTransactionId?: number;
  transactionId?: number;
}

export interface ICpcData {
  purchaseOrder?: string;
  taxAmount?: number;
  isTaxExempt?: TaxType;
}

export type TaxType = "SALESTAX" | "TAXEXEMPT" | "NOTUSED";