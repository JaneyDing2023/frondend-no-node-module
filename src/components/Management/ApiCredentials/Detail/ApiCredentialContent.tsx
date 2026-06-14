"use client";

import PageHeader from "@/components/Common/PageHeader";
import { usePossessive } from "@/hooks/usePossessive";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { UserDetails } from "@/types/User.types";
import {
  VegaBanner,
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaCard,
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { ReactNode } from "react";

export default function ApiCredentialDetailContent({
  user,
  headerSlotRender,
  onClose,
}: {
  user: UserDetails;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onClose: VoidFunction;
}) {
  const params = useParams<UserRoute>();
  const { push } = useRouter();
  const possessiveUserName = usePossessive(user.userName);

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader
              textPrimary={`View ${possessiveUserName} API Credential`}
              textSecondary={`View API Credential information below, and take actions on this account`}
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
            <VegaFont variant="font-h5">API Credential Information</VegaFont>
            <VegaFlex
              direction="col"
              alignItems="stretch"
              justifyContent="start"
              gap="size-16"
            >
              <VegaFlex direction="row" gap="size-8">
                <VegaIcon size="size-24" icon="far fa-user"></VegaIcon>
                <VegaFont>{user.userName}</VegaFont>
              </VegaFlex>

              <VegaFlex direction="row" gap="size-8">
                <VegaIcon size="size-24" icon="far fa-envelope" />
                <VegaFont>{user.email}</VegaFont>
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
              <VegaFont>{user.claims.join(", ")}</VegaFont>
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
            onVegaClick={(e) => {
              if (equals("edit", e.detail)) {
                push(
                  `/${params.merchant}/management/credentials/${params.id}/edit`
                );
              } else if (equals("delete", e.detail)) {
                //push(`/${params.merchant}/management/credentials/${params.id}/delete`);
              } else if (equals("unlock", e.detail)) {
                push(
                  `/${params.merchant}/management/credentials/${params.id}/unlock`
                );
              } else if (equals("reactivate", e.detail)) {
                push(
                  `/${params.merchant}/management/credentials/${params.id}/reactivate`
                );
              } else if (equals("deactivate", e.detail)) {
                push(
                  `/${params.merchant}/management/credentials/${params.id}/deactivate`
                );
              }
            }}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="edit"
              label="Edit API Credential"
              icon="far fa-pen-to-square"
            />
            <VegaButtonGroupItem
              itemKey="otherActions"
              icon="fa-solid fa-chevron-down"
              dropdownProps={{
                trigger: "click",
              }}
              dropdownSource={[
                {
                  key: "delete",
                  label: "Delete API Credential",
                  prefixIcon: "fa-regular fa-trash-xmark",
                  danger: true,
                },
                ...(user.isLockedOut
                  ? [
                      {
                        key: "unlock",
                        label: "Unlock Account",
                        prefixIcon: "fa-regular fa-unlock-keyhole",
                      },
                    ]
                  : []),
                ...(user.isActive
                  ? [
                      {
                        key: "deactivate",
                        label: "Deactivate Account",
                        prefixIcon: "fa-regular fa-user-xmark",
                      },
                    ]
                  : [
                      {
                        key: "reactivate",
                        label: "Reactivate Account",
                        prefixIcon: "fa-regular fa-user-check",
                      },
                    ]),
              ]}
            />
          </VegaButtonGroup>
        </VegaFlex>
      </VegaFlex>
    </>
  );
}
