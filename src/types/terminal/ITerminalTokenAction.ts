import { IPayor } from "../IPayor";

export interface ITerminalTokenAction {
  processingMethod?: "Credit" | "Debit";
  payor: IPayor;
}
