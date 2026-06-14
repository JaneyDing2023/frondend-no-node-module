import { Params } from "next/dist/server/request/params";

export interface MerchantRoute extends Params {
  locale: string;
  merchant: string;
}
