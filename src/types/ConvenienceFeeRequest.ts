import { PaymentMethod } from "@/types/enums/PaymentMethod";

interface IBaseFeeRequest {
  baseAmount: number;
  language: number;
}

export interface ICreditFeeRequest extends IBaseFeeRequest {
  cardNumber: string;
}

export interface IAchFeeRequest extends IBaseFeeRequest {
  routingNumber: string;
}

export interface ISavedAccountFeeRequest extends IBaseFeeRequest {
  paymentMethod: PaymentMethod;
}
