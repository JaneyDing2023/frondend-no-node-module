import { IBill } from "./Bill.types";

export type BillSearchResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      items: IBill[];
      totalCount: number;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };
