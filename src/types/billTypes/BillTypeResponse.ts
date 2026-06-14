import { IMerchantBillType } from "./IMerchantBillType";

/**
 * Represents the response for a single bill type.
 */

export type BillTypeResponse<TSuccess = boolean> = TSuccess extends true
  ? { isSuccessful: TSuccess; billType: IMerchantBillType }
  : { isSuccessful: TSuccess; message: string };
