"use client";

import PageHeader from "@/components/Common/PageHeader";
import { usePossessive } from "@/hooks/usePossessive";
import { useRouter } from "@/i18n/navigation";
import { mapClaimToWords } from "@/mappers/mapClaimToWords";
import { ClaimType } from "@/types/enums/ClaimType";
import UserRoute from "@/types/routes/UserRoute";
import { UserDetails } from "@/types/User.types";
import {
  VegaBanner,
  VegaBox,
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaCard,
  VegaChip,
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { ReactNode } from "react";
export default function UserDetailContent({
  user,
  headerSlotRender,
  onClose,
}: {
  user: UserDetails;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onClose: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<UserRoute>();

  const handleAddClicked = (key: string) => {
    if (equals("editUser", key)) {
      push(`/${params.merchant}/management/users/${params.id}/edit`);
    } else if (equals("unlockUser", key)) {
      push(`/${params.merchant}/management/users/${params.id}/unlock`);
    } else if (equals("deactivateUser", key)) {
      push(`/${params.merchant}/management/users/${params.id}/deactivate`);
    } else if (equals("reactivateUser", key)) {
      push(`/${params.merchant}/management/users/${params.id}/reactivate`);
    }
  };
  const possessiveFirstName = usePossessive(user.firstName);

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader
              textPrimary={`View User ${user.firstName} ${user.lastName}`}
              textSecondary={`View ${possessiveFirstName} user profile information below, and take actions on this account.`}
            />
          )
        : null}
      <VegaFlex direction="col" gap="size-20">
        {user.isLockedOut ? (
          <VegaBanner
            content="This account is currently locked."
            showCloseButton={false}
          />
        ) : null}
        {user.isActive === false ? (
          <VegaBanner
            content="This account is currently deactivated."
            showCloseButton={false}
          />
        ) : null}
        <VegaCard variant="border" padding="size-24">
          <VegaFlex direction="col" gap="size-16">
            <VegaFont variant="font-h5">User Information</VegaFont>
            <VegaFlex
              direction="col"
              alignItems="stretch"
              justifyContent="start"
              gap="size-16"
            >
              <VegaFlex direction="col" alignItems="stretch" gap="size-4">
                <VegaFlex direction="row" alignItems="center" gap="size-12">
                  <VegaFlex direction="row" alignItems="center" gap="size-8">
                    <VegaIcon size="size-20" icon="far fa-user"></VegaIcon>
                    <VegaFont
                      variant="font-field-label"
                      style={{
                        textAlign: "left",
                        verticalAlign: "top",
                        alignSelf: "stretch",
                      }}
                    >
                      {`${user.firstName} ${user.lastName}`}
                    </VegaFont>
                  </VegaFlex>
                  <VegaChip size="extra-small" text={user.role} />
                </VegaFlex>

                <VegaBox
                  padding={{
                    top: "0",
                    right: "0",
                    bottom: "0",
                    left: "size-32",
                  }}
                >
                  <VegaFont
                    variant="font-field-label-sm"
                    style={{
                      textAlign: "left",
                      verticalAlign: "top",
                      alignSelf: "stretch",
                    }}
                  >
                    {user.userName}
                  </VegaFont>
                </VegaBox>
              </VegaFlex>
              <VegaFlex
                direction="row"
                alignItems="center"
                justifyContent="start"
                gap="size-8"
              >
                <VegaIcon size="size-20" icon="far fa-envelope" />
                <VegaFont
                  variant="font-field-label"
                  style={{
                    textAlign: "left",
                    verticalAlign: "top",
                    alignSelf: "stretch",
                  }}
                >
                  {user.email}
                </VegaFont>
              </VegaFlex>
            </VegaFlex>
            <VegaDivider />
            <VegaFlex direction="col" gap="size-8">
              <VegaFont variant="font-field-label-em">Merchants</VegaFont>
              <VegaFont>{user.assignedMerchantNames.join(", ")}</VegaFont>
            </VegaFlex>
            <VegaDivider />
            <VegaFlex direction="col" gap="size-8">
              <VegaFont variant="font-field-label-em">Claims</VegaFont>
              <VegaFont>
                {user.claims
                  .map((claim) => {
                    // If claim is a string and matches a ClaimType key, convert to enum value
                    const enumValue =
                      ClaimType[claim as keyof typeof ClaimType];
                    if (enumValue !== undefined) {
                      return mapClaimToWords(enumValue as ClaimType);
                    }
                    // fallback: just show the string
                    return claim;
                  })
                  .join(", ")}
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
        </VegaCard>
        <VegaFlex
          direction="row"
          justifyContent="end"
          alignItems="center"
          gap="size-12"
        >
          <VegaButton variant="secondary" onVegaClick={onClose}>
            Close
          </VegaButton>
          <VegaButtonGroup
            id="userActions"
            onVegaClick={(e) => handleAddClicked(e.detail)}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="editUser"
              label="Edit User"
              icon="far fa-pen-to-square"
            />
            <VegaButtonGroupItem
              itemKey="otherActions"
              icon="fa-solid fa-chevron-down"
              dropdownProps={{
                trigger: "click",
              }}
              dropdownSource={[
                ...(user.isActive
                  ? [
                      {
                        key: "deactivateUser",
                        label: "Deactivate Account",
                        prefixIcon: "fa-regular fa-user-xmark",
                      },
                    ]
                  : [
                      {
                        key: "reactivateUser",
                        label: "Reactivate Account",
                        prefixIcon: "fa-regular fa-user-check",
                      },
                    ]),
                ...(user.isLockedOut
                  ? [
                      {
                        key: "unlockUser",
                        label: "Unlock Account",
                        prefixIcon: "fa-regular fa-unlock-keyhole",
                      },
                    ]
                  : []),
              ]}
            />
          </VegaButtonGroup>
        </VegaFlex>
      </VegaFlex>
    </>
  );
}
