import { IPayor } from "./IPayor";
import { AccountType } from "./enums/AccountType";
import { PaymentMethod } from "./enums/PaymentMethod";
import { TokenPaymentMethod } from "./enums/TokenPaymentMethod";

export interface ICustomerAccount extends IPayor {
  accountNumber: string;
  accountType: AccountType;
  achAccountType: string;
  achDepositType: string;
  cardNumber: string;
  expirationDate: string;
  isDefault: boolean;
  nameOnAccount: string;
  nickname: string;
  paymentMethod: PaymentMethod;
  routingNumber: string;
  token: string;
  tokenPaymentMethod: TokenPaymentMethod;
  achStandardEntryClass?: string;
}
