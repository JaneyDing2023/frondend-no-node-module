import { ClaimType } from "@/types/enums/ClaimType";

export function mapClaimToWords(claim: ClaimType) {
  switch (claim) {
    case ClaimType.ViewPaymentPlans:
      return "View Payment Plans";
    case ClaimType.CreatePaymentPlan:
      return "Create Payment Plan";
    case ClaimType.EditPaymentPlan:
      return "Edit Payment Plan";
    case ClaimType.EditPlanPaymentMethod:
      return "Edit Plan Payment Method";
    case ClaimType.ExecutePaymentPlanInstance:
      return "Execute Payment Plan Instance";
    case ClaimType.ViewWiFiPasswords:
      return "View WiFi Passwords";
    case ClaimType.CreatePaymentPlanInMerchantView:
      return "Create Payment Plan In Merchant View";
    case ClaimType.EmailPaymentPlanParticipants:
      return "Email Payment Plan Participants";
    case ClaimType.ManageBills:
      return "Manage Bills";
    default:
      return "Unknown";
  }
}
