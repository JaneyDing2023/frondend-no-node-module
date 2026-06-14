export enum TerminalActionStatus {
  /**
   * The action has not been started, indicating no action is currently running.
   */
  NotStarted = 0,
  /**
   * The action is currently in progress and awaiting a response.
   */
  InProgress,
  /**
   * The action has completed in a success state.
   */
  Success,
  /**
   * The action was either cancelled by the cashier user from the application or the customer from the terminal.
   */
  Cancelled,
  /**
   * The action has completed in a failed state.
   */
  Failed,
}
