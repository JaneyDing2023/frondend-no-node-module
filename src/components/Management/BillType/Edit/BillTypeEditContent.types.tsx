import { Language } from "@/types/enums/Language";

export interface IBillTypePaymentsDisabledMessagesForm {
  paymentsEnabled: boolean;
  languageMessages: {
    [K in keyof typeof Language]: { message: string };
  };
}
