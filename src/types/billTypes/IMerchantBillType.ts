import { IMerchantBillTypeBase } from "./IMerchantBillTypeBase";
import { IMerchantBillTypeVersion } from "./IMerchantBillTypeVersion";

/**
 * Represents the full details of a bill type, including its version, returned by the 'get' API.
 */

export interface IMerchantBillType
  extends Omit<IMerchantBillTypeBase, "billTypeVersion"> {
  language: string;
  description: string;
  imageFileContent: string;
  billTypeVersion: IMerchantBillTypeVersion;
}
