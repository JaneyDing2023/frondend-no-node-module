import { IMutateBillDto } from "./Bill.types";
import { IBaseResponse } from "./IBaseResponse";

export interface IBillInsertRequest {
  bill: IMutateBillDto;
  user: { userName?: string; userId?: number };
}

export interface IBillInsertResponse extends IBaseResponse {
  billId?: number;
}
