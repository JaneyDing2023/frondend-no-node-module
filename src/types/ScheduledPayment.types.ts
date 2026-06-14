import { IScheduledPaymentDetailResponse } from "@/app/api/types/ScheduledPayment.types";
import { PaymentPlanScheduleType } from "./enums/PaymentPlanScheduleType";
import { PaymentPlanType } from "./enums/PaymentPlanType";

export interface SimpleScheduledPayment {
  createdDate: string;
  id: number;
  status: string;
  amount: number;
  amountCollected: number;
  billTypeName: string;
  id1: string;
  identifier1Label: string;
  id2: string;
  identifier2Label: string;
  id3: string;
  identifier3Label: string;
  id4: string;
  identifier4Label: string;
  planType: PaymentPlanType;
  scheduleType: PaymentPlanScheduleType;
  payorFirstName: string;
  payorLastName: string;
}

export type ScheduledPaymentSearchResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        scheduledPayments: SimpleScheduledPayment[];
        nextPageToken: number | null;
        previousPageToken: number | null;
      }
    : {
        isSuccessful: TSuccess;
        nextPageToken: null;
        previousPageToken: null;
        message: string;
      };

export type ScheduledPaymentDetailResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        scheduledPaymentDetail: IScheduledPaymentDetailResponse;
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };

export type CreateScheduledPaymentResponse<TSuccess = boolean> =
  TSuccess extends true
    ? {
        isSuccessful: TSuccess;
        scheduledPaymentId: number;
      }
    : {
        isSuccessful: TSuccess;
        message: string;
      };
