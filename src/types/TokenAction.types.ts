import { ICustomerAccount } from "./ICustomerAccount";
import { PaymentMethod } from "./enums/PaymentMethod";

export type TokenizationResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      tokenId: number;
      paymentMethod: PaymentMethod;
      isSuccessful: TSuccess;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export type GetAccountTokenByIdResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        accountToken: ICustomerAccount;
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };
