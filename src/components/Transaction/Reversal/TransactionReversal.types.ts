export interface IReversalFormAmounts {
  baseAmountToRefund: string;
  feeAmountToRefund?: string;
}

export interface IReversalDetails {
  bills: ITransactionReversalBill[];
  reason: string;
}

export interface ITransactionReversalBill {
  id: string;
  amount: number;
  amountToRefund: string;
  billTypeName: string;
  id1: string;
  id2?: string;
  id3?: string;
  id4?: string;
}

export interface IPaymentReversal {
  baseAmountToRefund?: number;
  expectedFeeAmountToRefund?: number;
  orderId?: string;
  reason: string;
  transactionId: number;
  bills: ITransactionReversalBill[];
}

export interface ICancelRefund {
  reason: string;
  transactionId: number;
}
