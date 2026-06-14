import { IMerchantBillTypeVersion } from "./IMerchantBillTypeVersion";

export type BillTypeVersion = Pick<
  IMerchantBillTypeVersion,
  | "billTypeVersionId"
  | "amount"
  | "identifier1"
  | "identifier2"
  | "identifier3"
  | "identifier4"
  | "paymentsDisabled"
>;
