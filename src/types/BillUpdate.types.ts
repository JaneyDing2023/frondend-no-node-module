import { IMutateBillDto } from "./Bill.types";

export interface IBillUpdateRequest {
  bill: IMutateBillDto;
  user: { userName?: string; userId?: number };
}
