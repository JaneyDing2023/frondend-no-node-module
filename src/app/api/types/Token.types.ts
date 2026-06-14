export interface IAccountToken {
  AccountToken_ID: number;
  PaymentMethod: string;
  Token: string;
  ExpirationMonth: string;
  ExpirationYear: string;
  Last4: string;
  ACHAccountType: string;
  ACHDepositType: string;
  CustomerNameOnAccount: string;
  CustomerFirstName: string;
  CustomerMiddleName: string;
  CustomerLastName: string;
  CustomerAddress: string;
  CustomerCity: string;
  CustomerState: string;
  CustomerZip: string;
  CustomerCountry: string;
  CustomerPhone: string;
  CustomerPhoneRegionCode: string;
  CustomerEmailAddress: string;
  ACHStandardEntryClass: string;
  CustomerBusinessName: string;
}
