export interface IMerchantBillTypeVersionBase {
  billTypeVersionId: number;
  paymentPlanEligible: boolean;
  notificationEligible: boolean;
  autoPayEligible: boolean;
  paymentsDisabled: boolean;
}
