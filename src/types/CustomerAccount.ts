import { ICustomerAccount } from "./ICustomerAccount";
import { PaymentMethodOptions } from "./PaymentMethodOptions";
import { PaymentMethod } from "./enums/PaymentMethod";

export type CreateCustomerAccount = Omit<
  ICustomerAccount,
  "nickname" | "token" | "paymentMethod" | "tokenPaymentMethod"
> & { paymentMethodOption: PaymentMethodOptions };

export type CreateAccountResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      accountNumber?: string;
      nickName?: string;
      paymentMethod?: PaymentMethod;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };
