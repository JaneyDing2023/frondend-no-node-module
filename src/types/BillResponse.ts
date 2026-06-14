import { IBill, IMerchantBill } from "@/types/Bill.types";

export type GetBillResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      bill: IBill;
      isSuccessful: TSuccess;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export type GetMerchantBillResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      bill: IMerchantBill;
      isSuccessful: TSuccess;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export type BillUpdateResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      customerId: number;
      isSuccessful: TSuccess;
    }
  : {
      isSuccessful: TSuccess;
      billErrorMessage?: string;
      customerErrorMessage?: string;
    };

export type BillInsertResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      billId: number;
      customerId?: number;
      isSuccessful: TSuccess;
    }
  : {
      isSuccessful: TSuccess;
      billErrorMessage?: string;
      customerErrorMessage?: string;
    };
