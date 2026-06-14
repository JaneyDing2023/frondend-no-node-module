import { IFutureDatedBillTransaction } from "@/types/FutureDatedTransaction.types";

export interface IEditFutureDatedTransactionForm {
  transactionDateUtc: string;
  bills: IFutureDatedBill[];
}

export interface IFutureDatedBill
  extends Omit<IFutureDatedBillTransaction, "amount"> {
  amount: string;
  customAmount?: string;
}
