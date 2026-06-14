import { ITerminal } from "./ITerminal";

export interface IError {
  memberName: string;
  message: string;
}

export interface ITerminalAddResponse extends ITerminal {
  isSuccess: boolean;
  errors: IError[];
}
