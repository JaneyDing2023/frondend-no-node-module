import { IMerchantApplicationConfiguration } from "./IMerchantApplicationConfiguration";

export type MerchantApplicationConfigurationResult<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        merchantApplications: IMerchantApplicationConfiguration[];
      }
    : { isSuccessful: TSuccess; message: string };
