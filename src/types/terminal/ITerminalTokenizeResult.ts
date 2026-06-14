interface IReadDetails {
  ReadId: string;
  PaymentMethod: number;
  Amount: number;
  ConvenienceFee: number;
  ExpirationMonth: number;
  ExpirationYear: number;
  AccountLastFour: string;
  CardHolderName: string;
  EntryMethod: number;
  IsEmvFallback: boolean;
  PreviousEmvAlsoFallback: boolean;
}

export interface ITerminalTokenizeResult {
  ReadDetails: IReadDetails;
  Successful: boolean;
  Token: string;
  ErrorCode: number;
  ErrorCodeDetails: string | null;
}

export interface IBollettaDeviceServiceTokenResult {
  readDetails?: IReadDetails;
  token?: string;
}
