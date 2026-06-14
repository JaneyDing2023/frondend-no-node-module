import { IBaseResponse } from "./IBaseResponse";

export interface IApiKeyResponse extends IBaseResponse {
  apiKey: string;
}
