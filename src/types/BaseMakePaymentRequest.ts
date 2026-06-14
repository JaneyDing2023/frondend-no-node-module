import { IBill } from "./Bill.types";

export interface BaseMakePaymentRequest {
  bills: Pick<
    IBill,
    "billType" | "id1" | "id2" | "id3" | "id4" | "amount" | "customAmount"
  >[];
  merchantCustomerID: string;
}
