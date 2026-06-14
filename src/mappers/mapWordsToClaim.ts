import { ClaimType } from "@/types/enums/ClaimType";

export function mapWordsToClaim(claimName: string): string | undefined {
  switch (claimName) {
    case "View Payment Plans":
      return ClaimType[ClaimType.ViewPaymentPlans];
    case "Create Payment Plan":
      return ClaimType[ClaimType.CreatePaymentPlan];
    case "Edit Payment Plan":
      return ClaimType[ClaimType.EditPaymentPlan];
    case "Edit Plan Payment Method":
      return ClaimType[ClaimType.EditPlanPaymentMethod];
    case "Execute Payment Plan Instance":
      return ClaimType[ClaimType.ExecutePaymentPlanInstance];
    case "View WiFi Passwords":
      return ClaimType[ClaimType.ViewWiFiPasswords];
    case "Create Payment Plan In Merchant View":
      return ClaimType[ClaimType.CreatePaymentPlanInMerchantView];
    case "Email Payment Plan Participants":
      return ClaimType[ClaimType.EmailPaymentPlanParticipants];
    case "Manage Bills":
      return ClaimType[ClaimType.ManageBills];
    default:
      return undefined;
  }
}
