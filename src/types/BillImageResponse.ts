import { IBillImage } from "./IBillImage";

export type BillImageResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      billImage: IBillImage;
      isSuccessful: TSuccess;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };
