"use client";

import PasswordGroup from "@/components/PasswordGroup/PasswordGroup";
import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import useRoleOptions from "@/hooks/useRoles";
import { UserCreateEdit } from "@/types/User.types";
import {
  VegaBanner,
  VegaBox,
  VegaButtonLink,
  VegaFlex,
  VegaGrid,
  VegaInput,
  VegaInputSelect,
} from "@globalpayments/vega-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PageCard from "../../../Page/PageCard";
import RolePermissionModal from "../RolePermissionModal/RolePermissionModal";

export default function UserEditForm({
  user,
  userUpdater,
}: {
  user: UserCreateEdit;
  userUpdater: ObjectReducerDispatch<UserCreateEdit>;
}) {
  const [rolePermissionsOpen, setRolePermissionsOpen] = useState(false);
  const inputRef = useRef<HTMLVegaInputElement>(null);
  const [roleOptions, getRoleNumericValue] = useRoleOptions([
    "Admin",
    "ApplicationAdmin",
    "GroupAdmin",
    "Merchant",
    "MerchantAdmin",
  ]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.doFocus();
    }
  }, []);

  return (
    <>
      <PageCard variant="border" header="User Information">
        <VegaGrid column={3} gap="size-20">
          <VegaInput
            id="firstName"
            data-vega-form="firstName"
            label="First Name"
            ref={inputRef}
            value={user?.firstName || ""}
            required={true}
            maxLength={50}
            onVegaChange={(e) =>
              userUpdater({
                type: "change",
                prop: "firstName",
                value: e.detail,
              })
            }
          />
          <VegaInput
            id="middleName"
            data-vega-form="middleName"
            label="Middle Name"
            required={false}
            maxLength={50}
            value={user?.middleName || ""}
            onVegaChange={(e) =>
              userUpdater({
                type: "change",
                prop: "middleName",
                value: e.detail,
              })
            }
          />
          <VegaInput
            id="lastName"
            data-vega-form="lastName"
            label="Last Name"
            required={true}
            maxLength={50}
            value={user?.lastName || ""}
            onVegaChange={(e) =>
              userUpdater({
                type: "change",
                prop: "lastName",
                value: e.detail,
              })
            }
          />
        </VegaGrid>
        <VegaBox gridColumn="1 / span 2">
          <VegaFlex justifyContent="end">
            <VegaButtonLink
              label="View Role Permissions"
              onVegaClick={() => {
                setRolePermissionsOpen(true);
              }}
            />
          </VegaFlex>
          <VegaInputSelect
            id="role"
            data-vega-form="role"
            label="Role"
            required={true}
            placeholder={`Search`}
            value={getRoleNumericValue(user.role)}
            onVegaChange={(e) =>
              userUpdater({
                type: "change",
                prop: "role",
                value: e.detail as string,
              })
            }
            source={roleOptions}
          />
        </VegaBox>
        <VegaGrid column={2} gap="size-20">
          <VegaBox gridColumn="1 / span 2">
            <VegaBanner
              content="Leave the password and confirm password fields blank to keep the current password."
              showCloseButton={false}
            />
          </VegaBox>
          <PasswordGroup
            required={false}
            password={user?.password}
            confirmPassword={user?.confirmPassword}
            onPasswordChange={(e) =>
              userUpdater({
                type: "change",
                prop: "password",
                value: e,
              })
            }
            onConfirmPasswordChange={(e) =>
              userUpdater({
                type: "change",
                prop: "confirmPassword",
                value: e,
              })
            }
          />
        </VegaGrid>
      </PageCard>
      {rolePermissionsOpen
        ? createPortal(
            <RolePermissionModal
              isOpen={rolePermissionsOpen}
              setOpen={setRolePermissionsOpen}
            ></RolePermissionModal>,
            document.body
          )
        : null}
    </>
  );
}
