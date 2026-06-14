import { DeviceType } from "./enums/DeviceType";

export interface IBdsStatusResult {
  /**
   * Indicates that BDS is running and there is a terminal that is connected
   */
  readonly isAvailable: boolean;
  /**
   * Indicates that BDS is running
   */
  readonly isServiceRunning: boolean;
  /**
   * Indicates the type of device connected to BDS
   */
  readonly deviceType: DeviceType;
}
