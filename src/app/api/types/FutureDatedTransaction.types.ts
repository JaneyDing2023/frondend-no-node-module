export interface IFutureDatedTransactionSearchDetail {
  FutureDatedTransaction_ID: number;
  Application_ID: number;
  TransactionDateUTC: string;
  Amount: number;
  FeeAmount: number;
  PayorFirstName: string;
  PayorMiddleName: string;
  PayorLastName: string;
  IsSuccessful: boolean;
  Attempts: number;
  IsCancelled: boolean;
  TransactionType: string;
  "FutureDatedBillTransactions@odata.count": number;
}

export interface IFutureDatedTransactionResponse
  extends Omit<
    IFutureDatedTransactionSearchDetail,
    "FutureDatedBillTransactions@odata.count"
  > {
  CreatedByUser_ID: number | null;
  UpdatedByUser_ID: number | null;
  PayorEmailAddress: string;
  PayorPhoneNumber: string;
  PayorAddress: string | null;
  PayorCity: string | null;
  PayorState: string | null;
  PayorCountry: string;
  PayorPostalCode: string | null;
  Transaction_ID: number | null;
  Errors: string | null;
  CreateDateUTC: string;
  UpdateDateUTC: string;
  PayorBusinessName: string | null;
  PayorPhoneNumberRegionCode: string;
  FutureDatedBillTransactions: {
    FutureDatedBillTransaction_ID: number;
    ID1: string;
    ID2: string;
    ID3: string;
    ID4: string;
    Amount: number;
    BillType: {
      Name: string;
    };
    BillTypeVersion: {
      AmountLabel: string;
      AmountIsDropDown: boolean;
      AmountSelectionList: string | null;
      Identifier1Label: string;
      Identifier2Label: string;
      Identifier3Label: string;
      Identifier4Label: string;
    };
  }[];
  AccountToken: {
    PaymentMethod: string;
    ExpirationMonth: string;
    ExpirationYear: string;
    Last4: string;
    ACHAccountType: string;
    ACHDepositType: string;
  };
  User: {
    UserName: string;
  };
}

export interface IFutureDatedTransactionSearchResult {
  value: IFutureDatedTransactionSearchDetail[];
  "@odata.count": number;
}

export interface IActionCompletedBy {
  UserName: string;
}

export interface IFutureDatedTransactionHistory {
  FutureDatedTransactionHistory_ID: number;
  ActionDateTimeUTC: string;
  ActionDescription: string;
  PreviousValue: string | null;
  NewValue: string | null;
  User: IActionCompletedBy | null;
}

export interface IFutureDatedTransactionHistoryResponse {
  FutureDatedTransaction_ID: number;
  FutureDatedTransactionHistories: IFutureDatedTransactionHistory[];
}
