export interface IMerchantPaymentPlanConfiguration {
  allowExpandedPaymentScheduling: boolean;
  allowPaymentPlanAuthorizationUpload: boolean;
  allowPaymentPlans: boolean;
  enableManualACHEntryforPaymentPlansandRecurringPayments: boolean;
  enableManualCardEntryforPaymentPlansandRecurringPayments: boolean;
  enablePaxforPaymentPlansandRecurringPayments: boolean;
  paymentPlanContractTemplateID: number;
  allowRecurringPayments: boolean;
  recurringPaymentContractTemplateID: number;
}
