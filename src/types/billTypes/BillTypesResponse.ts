import { IMerchantBillTypeBase } from "./IMerchantBillTypeBase";

/**
 * Represents the response for multiple bill types. This is a slimmed-down version of the full bill type details.
 */

export type BillTypesResponse<TSuccess = boolean> = TSuccess extends true
  ? { isSuccessful: TSuccess; billTypes: IMerchantBillTypeBase[] }
  : { isSuccessful: TSuccess; message: string };
