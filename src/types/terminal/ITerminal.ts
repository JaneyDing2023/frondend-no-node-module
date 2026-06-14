import { DeviceType } from "./enums/DeviceType";

export interface ITerminal {
  deviceType: DeviceType;
  isConnected: boolean;
  isLocal: boolean;
  isSelected: boolean;
  lastConnectedDateUTC: string;
  make: string;
  model: string;
  serialNumber: string;
  terminalDescription: string;
  terminalUserId: number;
}
