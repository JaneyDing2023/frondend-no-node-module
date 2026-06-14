export type MerchantConfigurationResult<
  T,
  TSuccess = boolean,
> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      merchantFriendlyName: string;
      merchantConfigValues: T;
    }
  : { isSuccessful: TSuccess; message: string };
