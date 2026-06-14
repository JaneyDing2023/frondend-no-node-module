import { Role } from "@/types/enums/Role";

export function mapRoleToWords(role?: Role) {
  switch (role) {
    case Role.Merchant:
      return "Merchant";
    case Role.ApplicationAdmin:
      return "Application Admin";
    case Role.Admin:
      return "Admin";
    case Role.Cashier:
      return "Cashier";
    case Role.AdvancedCashier:
      return "Advanced Cashier";
    case Role.MerchantAdmin:
      return "Merchant Admin";
    case Role.Reporting:
      return "Reporting";
    case Role.CashierPlus:
      return "Cashier Plus";
    case Role.ReportingAdvancedCashier:
      return "Reporting Advanced Cashier";
    case Role.GroupAdmin:
      return "Group Admin";
    default:
      return "Unknown";
  }
}
