import { BankInformation } from "@/types/BankInformation";
import { IBaseResponse } from "./IBaseResponse";
import { PaymentMethod } from "./enums/PaymentMethod";

export interface IBaseFeeResponse extends IBaseResponse {
  convenienceFee?: number;
  paymentMethod?: PaymentMethod;
}

export interface IAchFeeResponse extends IBaseFeeResponse {
  bankInformation?: BankInformation;
}
