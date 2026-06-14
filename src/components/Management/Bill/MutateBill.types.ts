import { IMerchantBill } from "@/types/Bill.types";
import { ProgressState } from "@/types/enums/ProgressState";

export interface IMutateBill {
  bill: IMerchantBill;
  progressState: ProgressState;
  billError?: string;
  customerError?: string;
}

export type BillActionPayload<T extends "change" | "commit"> =
  T extends "change"
    ? {
        type: T;
        merchant: string;
        value: Partial<IMerchantBill>;
      }
    : {
        type: T;
        merchant: string;
      };
