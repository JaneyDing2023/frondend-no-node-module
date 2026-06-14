import { IMaintenanceLanguageMessage } from "./IMaintenanceLanguageMessage";

export interface IMaintenanceMessage {
  maintenanceMessageId: number;
  messages: IMaintenanceLanguageMessage[];
  applications: string[];
  dateFromUtc: string;
  dateToUtc: string;
  timeZone: string;
}
