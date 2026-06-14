import { IMaintenanceLanguageMessage } from "./IMaintenanceLanguageMessage";

export interface ICreateMaintenanceMessageRequest {
  messages: IMaintenanceLanguageMessage[];
  dateFromUtc: string;
  dateToUtc: string;
  applications: string[];
  timeZone: string;
}
