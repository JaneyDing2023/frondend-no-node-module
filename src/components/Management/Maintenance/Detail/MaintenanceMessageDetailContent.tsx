"use client";

import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { getTimezoneString } from "@/helperFunctions/TimeZoneUtils";
import { useRouter } from "@/i18n/navigation";
import { IMaintenanceMessage } from "@/types/maintenanceMessages";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaButtonGroupCustomEvent } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import MaintenanceMessageDeleteModal from "../Delete/MaintenanceMessageDeleteModal";

export default function MaintenanceMessageDetailContent({
  detail,
}: {
  detail: IMaintenanceMessage;
}) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  const handleDropdownButtonClick = (e: VegaButtonGroupCustomEvent<string>) => {
    switch (e.detail) {
      case "delete":
        setIsDeleteModalOpen(true);
        break;
      case "edit":
        push(`/${params.merchant}/management/maintenance/${params.id}/edit`);
        break;
    }
  };

  return (
    <>
      <PageHeaderWithBackButton
        textPrimary="Maintenance Message"
        textSecondary="View maintenance message details, and edit or delete."
        onClick={() => push(`/${params.merchant}/management/maintenance`)}
      />
      <VegaFlex direction="col" gap="size-20">
        <VegaCard padding="size-24" variant="border">
          <VegaFlex direction="col" gap="size-16">
            <VegaFont variant="font-h5">Application Information</VegaFont>
            <VegaFlex direction="col" gap="size-8">
              <VegaFont variant="font-btn-label">Applications</VegaFont>
              <VegaFont variant="font-field-value">
                {detail.applications.join(", ")}
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
        </VegaCard>
        <VegaCard variant="border" padding="size-24">
          <VegaFlex direction="col" gap="size-16">
            <VegaFont variant="font-h5">Date and Time</VegaFont>
            <VegaFlex direction="col" gap="size-8">
              <VegaFont variant="font-btn-label">Timezone</VegaFont>
              <VegaFont variant="font-field-value">{detail.timeZone}</VegaFont>
            </VegaFlex>
            <VegaFlex direction="row" gap="size-16">
              <VegaFlex direction="col" gap="size-8">
                <VegaFont variant="font-btn-label">Date From</VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="far fa-calendar-days"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaFont variant="font-field-value">
                    {new Date(detail.dateFromUtc).toLocaleDateString()}
                  </VegaFont>
                </VegaFlex>
              </VegaFlex>
              <VegaFlex direction="col" alignItems="stretch" gap="size-8">
                <VegaFont variant="font-btn-label">Time</VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="fas fa-alarm-clock"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaFont variant="font-field-value">
                    {new Date(`${detail.dateFromUtc}Z`).toLocaleTimeString([], {
                      timeZone: getTimezoneString(detail.timeZone),
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </VegaFont>
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
            <VegaFlex
              direction="row"
              alignItems="stretch"
              justifyContent="start"
              gap="size-16"
            >
              <VegaFlex direction="col" gap="size-8">
                <VegaFont variant="font-btn-label">Date To</VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="far fa-calendar-days"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaFont variant="font-field-value">
                    {new Date(detail.dateToUtc).toLocaleDateString()}
                  </VegaFont>
                </VegaFlex>
              </VegaFlex>
              <VegaFlex
                direction="col"
                alignItems="stretch"
                justifyContent="start"
                gap="size-8"
              >
                <VegaFont
                  variant="font-btn-label"
                  style={{
                    textAlign: "left",
                    verticalAlign: "top",
                    alignSelf: "stretch",
                  }}
                >
                  Time
                </VegaFont>
                <VegaFlex direction="row" alignItems="center" gap="size-8">
                  <VegaIcon
                    size="size-16"
                    icon="fas fa-alarm-clock"
                    color="text-secondary"
                  ></VegaIcon>
                  <VegaFont variant="font-field-value">
                    {new Date(`${detail.dateToUtc}Z`).toLocaleTimeString([], {
                      timeZone: getTimezoneString(detail.timeZone),
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </VegaFont>
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
          </VegaFlex>
        </VegaCard>
        <VegaCard padding="size-24" variant="border">
          <VegaFlex direction="col" gap="size-16">
            <VegaFont variant="font-h5">Messages</VegaFont>
            <VegaFont variant="font-btn-label">Language</VegaFont>
            {detail.messages.map((msg, idx) => (
              <VegaFlex gap="size-16" direction="col" key={idx}>
                <VegaFont variant="font-field-value">{msg.language}</VegaFont>
                <VegaCard
                  padding={{ left: "size-16", y: "size-12" }}
                  variant="border"
                >
                  <VegaFlex
                    gap="size-8"
                    alignItems="start"
                    justifyContent="start"
                  >
                    <VegaBox padding={{ top: "size-2" }}>
                      <VegaIcon size="size-16" icon="far fa-message-lines" />
                    </VegaBox>
                    <VegaFont variant="font-field-label-sm">
                      {msg.message}
                    </VegaFont>
                  </VegaFlex>
                </VegaCard>
              </VegaFlex>
            ))}
          </VegaFlex>
        </VegaCard>
        <VegaFlex gap="size-8" justifyContent="end">
          <VegaButtonGroup
            id="messageActions"
            onVegaClick={handleDropdownButtonClick}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="edit"
              label="Edit Message"
              icon="fa-solid fa-pen-to-square"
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
                  label: "Delete Message",
                  prefixIcon: "fa-regular fa-trash-xmark",
                  danger: true,
                },
              ]}
            />
          </VegaButtonGroup>
        </VegaFlex>
      </VegaFlex>
      <MaintenanceMessageDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
}
