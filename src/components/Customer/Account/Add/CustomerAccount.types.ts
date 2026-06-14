import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";

interface IBaseAccount {
  nameOnAccount: string;
  isDefault: boolean;
  paymentMethod: PaymentMethod;
  tokenPaymentMethod: TokenPaymentMethod;
}

export interface ICreditCardAccount extends IBaseAccount {
  cardNumber: string;
  expirationDate: string;
}

export interface IAchAccount extends IBaseAccount {
  accountType: AccountType;
  routingNumber: string;
  accountNumber: string;
  achStandardEntryClass: string;
}
