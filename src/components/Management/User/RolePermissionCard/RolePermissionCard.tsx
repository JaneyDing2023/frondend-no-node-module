"use client";

import { Role } from "@/types/enums/Role";
import useRolePermissions from "@/hooks/useRolePermissions";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaTable,
  VegaTableBody,
  VegaTableCell,
  VegaTableHead,
  VegaTableHeadRow,
  VegaTableRow,
  VegaIcon,
  VegaTableHeadCell,
} from "@globalpayments/vega-react";

export default function RolePermissionCard({ role }: { role: Role }) {
  const [, , friendlyPermissions] = useRolePermissions();

  // Get the permissions map with friendly names
  const permissionsMap = friendlyPermissions(role);
  return (
    <VegaCard padding="size-24" variant="border">
      <VegaFlex direction="col" gap="size-16">
        <VegaTable id="rolePermissionsTable">
          <VegaTableHead>
            <VegaTableHeadRow>
              <VegaTableHeadCell>Task</VegaTableHeadCell>
              <VegaTableHeadCell></VegaTableHeadCell>
            </VegaTableHeadRow>
          </VegaTableHead>
          <VegaTableBody>
            {Array.from(permissionsMap).map(([permissionName, isGranted]) => (
              <VegaTableRow key={permissionName} rowKey={permissionName}>
                <VegaTableCell>
                  <VegaFont>{permissionName}</VegaFont>
                </VegaTableCell>
                <VegaTableCell textAlign="right">
                  <VegaIcon
                    icon={
                      isGranted
                        ? "far fa-regular fa-check"
                        : "far fa-regular fa-xmark"
                    }
                    color={isGranted ? "text-success" : "text-error"}
                  />
                </VegaTableCell>
              </VegaTableRow>
            ))}
          </VegaTableBody>
        </VegaTable>
      </VegaFlex>
    </VegaCard>
  );
}
