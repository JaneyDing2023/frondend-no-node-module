import { IMerchantBillTypeVersionBase } from "./IMerchantBillTypeVersionBase";

/**
 * Represents the slimmed-down version of the full bill type details returned by the 'list' API.
 */

export interface IMerchantBillTypeBase {
  billTypeId: number;
  name: string;
  transactionTypeId: string;
  isDefaultBillTypeForMerchant: boolean;
  isActive: boolean;
  billTypeVersion: IMerchantBillTypeVersionBase;
}
