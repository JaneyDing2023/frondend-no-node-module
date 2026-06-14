import { IConfigurationServiceResponseBase } from "../merchantConfigurations/IConfigurationServiceResponseBase";

export interface IMaintenanceMessage {
  maintenanceMessageId: number;
  messages: {
    message: string;
    language: string;
    languageName: string;
  }[];
  applications: string[];
  dateFromUtc: string;
  dateToUtc: string;
  timeZone: string;
}

export interface ConfigurationServiceMaintenanceMessageListResponse
  extends IConfigurationServiceResponseBase {
  messages: IMaintenanceMessage[];
}

export interface ConfigurationServiceMaintenanceMessageResponse
  extends IConfigurationServiceResponseBase {
  message: IMaintenanceMessage;
}
