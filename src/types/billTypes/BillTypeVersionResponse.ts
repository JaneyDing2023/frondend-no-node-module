import { BillTypeVersion } from "./BillTypeVersion";

/**
 * Represents the response for a single bill type version.
 */

export type BillTypeVersionResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      billTypeName: string;
      billTypeVersion: BillTypeVersion;
    }
  : { isSuccessful: TSuccess; message: string };
