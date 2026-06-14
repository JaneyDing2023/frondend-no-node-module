import { IMaintenanceMessage } from "./IMaintenanceMessage";

export type MaintenanceMessageDetailResult<TSuccess = boolean> =
  TSuccess extends true
    ? { isSuccessful: TSuccess; detail: IMaintenanceMessage }
    : { isSuccessful: TSuccess; message: string };
