import { IBaseResponse } from "./IBaseResponse";

export interface ReceiptResponse extends IBaseResponse {
  pdfContents: string;
}
