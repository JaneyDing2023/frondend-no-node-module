import { ICustomerAccount } from "./ICustomerAccount";

export type GetCustomerAccountResponse<TSuccess = boolean> =
  TSuccess extends true
    ? { isSuccessful: TSuccess; account: ICustomerAccount }
    : { isSuccessful: TSuccess; message: string };

export type GetCustomerAccountsResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        creditCardCustomerAccounts: ICustomerAccount[];
        achCustomerAccounts: ICustomerAccount[];
        debitCardCustomerAccounts: ICustomerAccount[];
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };
