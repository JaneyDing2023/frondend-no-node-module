import { IPayor } from "@/types/IPayor";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";

export interface ICustomerAccountResponse extends IPayor {
  accountNumber: string;
  accountType: AccountType;
  achAccountType: string;
  achDepositType: string;
  cardNumber: string;
  expirationMonth: number;
  expirationYear: number;
  isDefault: boolean;
  nameOnAccount: string;
  nickname: string;
  paymentMethod: PaymentMethod;
  routingNumber: string;
  token: string;
  tokenPaymentMethod: TokenPaymentMethod;
}
