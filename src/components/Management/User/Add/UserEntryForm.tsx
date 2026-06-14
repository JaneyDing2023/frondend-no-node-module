"use client";

import PasswordGroup from "@/components/PasswordGroup/PasswordGroup";
import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import useRoleOptions from "@/hooks/useRoles";
import { UserCreateEdit } from "@/types/User.types";
import {
  VegaBox,
  VegaButtonLink,
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaInput,
  VegaInputSelect,
} from "@globalpayments/vega-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PageCard from "../../../Page/PageCard";
import RolePermissionModal from "../RolePermissionModal/RolePermissionModal";

export default function UserEntryForm({
  user,
  userUpdater,
}: {
  user?: UserCreateEdit;
  userUpdater: ObjectReducerDispatch<UserCreateEdit>;
}) {
  const [rolePermissionsOpen, setRolePermissionsOpen] = useState(false);
  const inputRef = useRef<HTMLVegaInputElement>(null);
  const [roleOptions] = useRoleOptions([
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
      <VegaFlex gap="size-20" direction="col">
        <PageCard variant="border" header="User Information">
          <VegaGrid column={3} row={1} gap="size-16">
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
          <VegaGrid column={2} row={4} gap="size-16">
            <VegaBox gridColumn="1 / span 2">
              <VegaFlex justifyContent="end" gap="size-12">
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
                value={user?.role}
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
            <VegaBox gridColumn="1 / span 2">
              <VegaInput
                id="userName"
                data-vega-form="userName"
                label="User Name"
                required={true}
                maxLength={100}
                value={user?.userName || ""}
                onVegaChange={(e) =>
                  userUpdater({
                    type: "change",
                    prop: "userName",
                    value: e.detail,
                  })
                }
              />
            </VegaBox>
            <VegaBox gridColumn="1 / span 2">
              <VegaInput
                id="email"
                data-vega-form="email"
                label="Email Address"
                required={true}
                maxLength={100}
                type="email"
                value={user?.email || ""}
                onVegaChange={(e) =>
                  userUpdater({
                    type: "change",
                    prop: "email",
                    value: e.detail,
                  })
                }
              />
            </VegaBox>
            <PasswordGroup
              required={true}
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
            <VegaBox gridColumn="1 / span 2">
              <VegaFont color="text-secondary" variant="font-footnote1-short">
                Upon creation of a new user, they will receive an email from
                BillingMFA@e-hps.com with a link to Virtual Terminal + and a{" "}
                <VegaFont variant="font-btn-label-sm">
                  temporary password
                </VegaFont>{" "}
                to complete the boarding process.
              </VegaFont>
            </VegaBox>
          </VegaGrid>
        </PageCard>
      </VegaFlex>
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
