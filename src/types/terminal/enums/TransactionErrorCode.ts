export enum TransactionErrorCode {
  /**
   * No Error Occurred, Operation was successful
   */
  NoError = 0,

  /**
   * Some General Error Occurred, refer to the ErrorCodeDetails field for more information
   */
  GeneralError = 1,

  /**
   * The User Cancelled the Operation
   */
  UserCancel = 2,

  /**
   * Some error occurred with the Device (Bad Read, Device Not Found, etc)
   */
  DeviceFunctionError = 3,

  /**
   * Device is not capable of performing some action
   */
  DeviceCapabilityError = 4,

  /**
   * Error making the connection from the Bolletta Device Service to the Bolletta Web Service
   */
  ErrorCallingBolletta = 5,

  /**
   * Error within the Main Bolletta Service trying to call the issuer
   */
  ErrorCallingIssuer = 6,

  /**
   * Payment Decline, refer to the Issuer Response Code and Error Code Details for more information
   */
  Decline = 7,

  /**
   * Operation Cancelled via Admin operation
   */
  AdminCancel = 8,
}
