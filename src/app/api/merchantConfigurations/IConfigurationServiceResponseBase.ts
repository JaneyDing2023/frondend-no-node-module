import { ReturnMessage } from "./ReturnMessage";

export interface IConfigurationServiceResponseBase {
  returnMessages: ReturnMessage[];
  hasMessage: boolean;
  isSuccess: boolean;
  statusCode: string;
  globalTransactionId: string;
  application: string;
}
