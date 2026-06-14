import { PaymentPlanAuthorizationType } from "@/types/enums/PaymentPlanAuthorizationType";
import { PaymentPlanScheduleType } from "@/types/enums/PaymentPlanScheduleType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";

export interface IScheduledPayment {
  customer: ICustomer;
  bill: IScheduledPaymentBill;
  profileSelectionType: string;
  structure: IScheduledPaymentStructure;
  instances: IScheduledPaymentInstance[];
}

export interface IScheduledPaymentBill {
  billTypeId: number;
  billTypeVersionId: number;
  id1: string;
  id2: string;
  id3: string;
  id4: string;
}

export interface IScheduledPaymentStructure {
  scheduledPaymentType: PaymentPlanType;
  scheduleType: PaymentPlanScheduleType;
  amount: string;
  firstPaymentDate: string;
  secondPaymentDate: string;
  planEnding: string;
  endDate: string;
  numberOfPayments: number;
  authorizationType: PaymentPlanAuthorizationType;
  paymentAmount: string;
  finalPaymentAmount: number;
  primaryAccount?: ICustomerAccountTracked;
  paymentFeeAmount?: number;
  finalPaymentFeeAmount?: number;
  secondaryAccount?: ICustomerAccountTracked;
  secondaryAccountPaymentFee?: number;
  secondaryAccountFinalPaymentFee?: number;
}

export interface IScheduledPaymentInstance {
  paymentDate: Date;
  amount: number;
}

export type ICustomerAccountTracked = ICustomerAccount & {
  isNew: boolean;
};
