import { ICreateMaintenanceMessageRequest } from "./ICreateMaintenanceMessageRequest";

export interface IUpdateMaintenanceMessageRequest
  extends ICreateMaintenanceMessageRequest {
  maintenanceMessageId: number;
}
