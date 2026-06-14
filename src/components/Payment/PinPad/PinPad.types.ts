import { ITerminalPaymentAction } from "@/types/terminal";

export type PinPadFormProps = Pick<
  ITerminalPaymentAction,
  "payor" | "isCardPresent"
>;
