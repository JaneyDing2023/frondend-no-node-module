import { Role } from "@/types/enums/Role";

export function mapRoleToNames(role?: Role) {
  switch (role) {
    case Role.Merchant:
      return "Merchant";
    case Role.ApplicationAdmin:
      return "ApplicationAdmin";
    case Role.Admin:
      return "Admin";
    case Role.Cashier:
      return "Cashier";
    case Role.AdvancedCashier:
      return "AdvancedCashier";
    case Role.MerchantAdmin:
      return "MerchantAdmin";
    case Role.Reporting:
      return "Reporting";
    case Role.CashierPlus:
      return "CashierPlus";
    case Role.ReportingAdvancedCashier:
      return "ReportingAdvancedCashier";
    case Role.GroupAdmin:
      return "GroupAdmin";
    default:
      return "Unknown";
  }
}
