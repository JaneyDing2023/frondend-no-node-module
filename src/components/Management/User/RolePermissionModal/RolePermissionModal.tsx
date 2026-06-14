"use client";

import {
  VegaButton,
  VegaFlex,
  VegaModal,
  VegaTabGroup,
  VegaTabGroupPanel,
} from "@globalpayments/vega-react";
import RolePermissionCard from "../RolePermissionCard/RolePermissionCard";
import PageHeader from "@/components/Common/PageHeader";
import { mapRoleToWords } from "@/mappers/mapRoleToWords";
import { Role } from "@/types/enums/Role";

const getOrderedRoles = (): Role[] => {
  const roleOptions: Role[] = [
    Role.Cashier,
    Role.CashierPlus,
    Role.AdvancedCashier,
    Role.Reporting,
    Role.ReportingAdvancedCashier,
    Role.MerchantAdmin,
    Role.GroupAdmin,
  ];
  return roleOptions;
};

export default function RolePermissionModal({
  isOpen,
  setOpen,
}: {
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
}) {
  const roleOptions = getOrderedRoles().map((role: Role) => ({
    dataTarget: `nav-tab-${role}`,
    label: mapRoleToWords(role),
  }));
  return (
    <VegaModal
      open={isOpen}
      backdrop="static"
      size={{ XL: "50%" }}
      handleClose={() => {
        setOpen(false);
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Role Permissions"
          textSecondary="View the actions a user can take with various roles."
        />
      </div>
      <VegaTabGroup tabItems={roleOptions} variant="secondary">
        {getOrderedRoles().map((b) => {
          return (
            <VegaTabGroupPanel key={b} id={`nav-tab-${b}`}>
              <RolePermissionCard role={b} />
            </VegaTabGroupPanel>
          );
        })}
      </VegaTabGroup>
      <div slot="modal-footer">
        <VegaFlex gap="size-12" direction="row" justifyContent="end">
          <VegaButton
            variant="secondary"
            label="Close"
            onVegaClick={() => {
              setOpen(false);
            }}
            type="button"
          ></VegaButton>
        </VegaFlex>
      </div>
    </VegaModal>
  );
}
