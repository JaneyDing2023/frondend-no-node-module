export enum ConnectionState {
  /**
   * Manager is attempting to connect to the hub
   */
  Connecting = 0,
  /**
   * Manager has successfully connected to the hub, actions can now be invoked
   */
  Connected = 1,
  /**
   * Manager is attempting to reestablish connection to the hub
   */
  Reconnecting = 2,
  /**
   * Manager is disconnected from the hub, any actions invoked will result in a failure
   */
  Disconnected = 4,
}
