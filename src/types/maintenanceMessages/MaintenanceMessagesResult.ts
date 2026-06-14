import { IMaintenanceMessage } from "./IMaintenanceMessage";

export type MaintenanceMessagesResult<TSuccess = boolean> =
  TSuccess extends true
    ? { isSuccessful: TSuccess; messages: IMaintenanceMessage[] }
    : { isSuccessful: TSuccess; message: string };
