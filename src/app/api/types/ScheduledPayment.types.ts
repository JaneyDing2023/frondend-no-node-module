import { PaymentMethod } from "@/types/enums/PaymentMethod";

export interface IScheduledPaymentBill {
  billTypeName: string;
  id1: string;
  identifier1Label: string;
  id2: string;
  identifier2Label: string;
  id3: string;
  identifier3Label: string;
  id4: string;
  identifier4Label: string;
}

interface IScheduledPaymentSlim {
  id: number;
  amount: number;
  amountCollected: number;
  status: string;
  createdDate: string;
  bills: IScheduledPaymentBill[];
  planType: number;
  scheduleType: number;
  payorFirstName?: string;
  payorLastName?: string;
}

export interface IScheduledPaymentsSearchResponse {
  paymentPlans: IScheduledPaymentSlim[];
  nextPageToken: number | null;
  previousPageToken: number | null;
  rowsReturned: number;
}

export interface IScheduledPaymentAccount {
  paymentMethod: PaymentMethod;
  accountLastFour: string;
  expirationMonth: string;
  expirationYear: string;
  token: string;
}

export interface IScheduledPaymentDetailResponse extends IScheduledPaymentSlim {
  primaryAccount: IScheduledPaymentAccount;
  secondaryAccount?: IScheduledPaymentAccount;
  createdBy: string;
  initialPaymentMethod: number;
  totalNumberOfPayments: number;
  payorEmail: string;
  payorPhoneNumber: string;
}
