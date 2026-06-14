import { ITerminal } from "./ITerminal";
import { IError } from "./ITerminalAddResponse";

export interface IActivateTerminalResult {
  isSuccessful: boolean;
  errors?: IError[];
  terminal?: ITerminal | null;
}
