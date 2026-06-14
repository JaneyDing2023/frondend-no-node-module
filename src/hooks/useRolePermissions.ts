import { useMemo } from "react";
import { Role } from "@/types/enums/Role";
import { RoleTask } from "@/types/enums/RoleTask";

/**
 * Gets key-value pairs of roles for select lists
 * @returns Array of objects with id and displayName properties sorted by displayName
 */
export default function useRolePermissions(): [
  getRolePermissions: (role: Role) => Map<RoleTask, boolean>,
  hasRolePermission: (role: Role, task: RoleTask) => boolean,
  friendlyPermissions: (role: Role) => Map<string, boolean>,
] {
  const rolePermissionMap = useMemo(
    () =>
      new Map<RoleTask, boolean>([
        [RoleTask.ProcessPayments, false],
        [RoleTask.ViewTransactionHistory, false],
        [RoleTask.VoidTransaction, false],
        [RoleTask.RefundTransaction, false],
        [RoleTask.EndOfDayReporting, false],
        [RoleTask.ViewAllReporting, false],
        [RoleTask.ReportExportFunctionality, false],
        [RoleTask.AddEditDeleteUserAccounts, false],
        [RoleTask.AddMerchantAdmins, false],
      ]),
    []
  );
  // Function to check if a role has a specific permission
  const hasRolePermission = (role: Role, task: RoleTask): boolean => {
    const permissions = getRolePermissions(role);
    return permissions.get(task) || false;
  };

  // Map friendly names to permission values
  const friendlyPermissions = (role: Role): Map<string, boolean> => {
    const permissions = getRolePermissions(role);
    const friendlyMap = new Map<string, boolean>();
    permissions.forEach((value, key) => {
      friendlyMap.set(key, value);
    });
    return friendlyMap;
  };

  const getRolePermissions = (role: Role): Map<RoleTask, boolean> => {
    switch (role) {
      case Role.Cashier:
        rolePermissionMap.set(RoleTask.ProcessPayments, true);
        rolePermissionMap.set(RoleTask.ViewTransactionHistory, true);
        rolePermissionMap.set(RoleTask.EndOfDayReporting, true);
        break;
      case Role.CashierPlus:
        rolePermissionMap.set(RoleTask.ProcessPayments, true);
        rolePermissionMap.set(RoleTask.ViewTransactionHistory, true);
        rolePermissionMap.set(RoleTask.VoidTransaction, true);
        rolePermissionMap.set(RoleTask.EndOfDayReporting, true);
        break;

      case Role.AdvancedCashier:
        rolePermissionMap.set(RoleTask.ProcessPayments, true);
        rolePermissionMap.set(RoleTask.ViewTransactionHistory, true);
        rolePermissionMap.set(RoleTask.VoidTransaction, true);
        rolePermissionMap.set(RoleTask.RefundTransaction, true);
        rolePermissionMap.set(RoleTask.EndOfDayReporting, true);
        break;

      case Role.Reporting:
        rolePermissionMap.set(RoleTask.ViewTransactionHistory, true);
        rolePermissionMap.set(RoleTask.EndOfDayReporting, true);
        rolePermissionMap.set(RoleTask.ViewAllReporting, true);
        rolePermissionMap.set(RoleTask.ReportExportFunctionality, true);
        break;

      case Role.ReportingAdvancedCashier:
        rolePermissionMap.set(RoleTask.ProcessPayments, true);
        rolePermissionMap.set(RoleTask.ViewTransactionHistory, true);
        rolePermissionMap.set(RoleTask.VoidTransaction, true);
        rolePermissionMap.set(RoleTask.RefundTransaction, true);
        rolePermissionMap.set(RoleTask.EndOfDayReporting, true);
        rolePermissionMap.set(RoleTask.ViewAllReporting, true);
        rolePermissionMap.set(RoleTask.ReportExportFunctionality, true);
        break;

      case Role.MerchantAdmin:
        rolePermissionMap.set(RoleTask.ProcessPayments, true);
        rolePermissionMap.set(RoleTask.ViewTransactionHistory, true);
        rolePermissionMap.set(RoleTask.VoidTransaction, true);
        rolePermissionMap.set(RoleTask.RefundTransaction, true);
        rolePermissionMap.set(RoleTask.EndOfDayReporting, true);
        rolePermissionMap.set(RoleTask.ViewAllReporting, true);
        rolePermissionMap.set(RoleTask.ReportExportFunctionality, true);
        rolePermissionMap.set(RoleTask.AddEditDeleteUserAccounts, true);
        break;

      case Role.GroupAdmin:
        rolePermissionMap.set(RoleTask.ProcessPayments, true);
        rolePermissionMap.set(RoleTask.ViewTransactionHistory, true);
        rolePermissionMap.set(RoleTask.VoidTransaction, true);
        rolePermissionMap.set(RoleTask.RefundTransaction, true);
        rolePermissionMap.set(RoleTask.EndOfDayReporting, true);
        rolePermissionMap.set(RoleTask.ViewAllReporting, true);
        rolePermissionMap.set(RoleTask.ReportExportFunctionality, true);
        rolePermissionMap.set(RoleTask.AddEditDeleteUserAccounts, true);
        rolePermissionMap.set(RoleTask.AddMerchantAdmins, true);
        break;
    }

    return rolePermissionMap;
  };
  return [getRolePermissions, hasRolePermission, friendlyPermissions];
}
