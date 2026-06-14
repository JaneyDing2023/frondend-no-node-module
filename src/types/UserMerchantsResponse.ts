import { MerchantInfo } from "better-auth/types";

export type UserMerchantsResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      merchants: MerchantInfo[];
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };
