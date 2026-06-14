"use client";

import PageHeader from "@/components/Common/PageHeader";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import WarningExclamation from "@/components/images/WarningExclamation";
import ModalCard from "@/components/ModalCard/ModalCard";
import { formatDateWithTimezone } from "@/helperFunctions/TimeZoneUtils";
import { useRouter } from "@/i18n/navigation";
import { IMaintenanceMessage } from "@/types/maintenanceMessages/IMaintenanceMessage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaButton,
  VegaButtonCircle,
  VegaCard,
  VegaFlex,
  VegaTable,
  VegaTableBody,
  VegaTableCell,
  VegaTableHead,
  VegaTableHeadCell,
  VegaTableHeadRow,
  VegaTableRow,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { pipe, pluck, uniq } from "ramda";
import { useMemo } from "react";

type MaintenanceMessageRow = {
  id: number;
  key: string;
  applications: string;
  startDate: string;
  endDate: string;
  languages: string;
};

export default function MaintenanceMessagesContent({
  messages,
}: {
  messages: IMaintenanceMessage[];
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  const tableData = useMemo(
    () =>
      messages.flatMap((msg: IMaintenanceMessage) => ({
        id: msg.maintenanceMessageId,
        key: String(msg.maintenanceMessageId),
        applications: msg.applications.join(", "),
        startDate: formatDateWithTimezone(msg.dateFromUtc, msg.timeZone),
        endDate: formatDateWithTimezone(msg.dateToUtc, msg.timeZone),
        languages: pipe(pluck("language"), uniq)(msg.messages).join(", "),
      })),
    [messages]
  );

  const navigate = () => push(`/${params.merchant}/management`);

  return (
    <>
      <PageHeaderWithBackButton
        textPrimary="Maintenance Events"
        textSecondary="Inform users of upcoming maintenance."
        onClick={navigate}
      />
      <VegaCard padding="size-32">
        <VegaFlex gap="size-24" direction="col">
          <VegaFlex
            gap="size-16"
            justifyContent="space-between"
            alignItems="center"
          >
            <PageHeader
              textPrimary="Maintenance Messages"
              textSecondary="Add, edit, or delete maintenance messages in multiple languages."
              variant="font-h5"
            />
            <VegaButton
              label="New Maintenance Message"
              variant="primary"
              icon="fa-solid fa-plus"
              onVegaClick={() =>
                push(`/${params.merchant}/management/maintenance/add`)
              }
            />
          </VegaFlex>

          {messages.length > 0 ? (
            <VegaCard variant="border" style={{ overflow: "hidden" }}>
              <VegaTable density="default" paddingX={["8px", "8px"]}>
                <VegaTableHead>
                  <VegaTableHeadRow>
                    <VegaTableHeadCell>Applications</VegaTableHeadCell>
                    <VegaTableHeadCell>Languages</VegaTableHeadCell>
                    <VegaTableHeadCell>Start Date</VegaTableHeadCell>
                    <VegaTableHeadCell>End Date</VegaTableHeadCell>
                    <VegaTableHeadCell textAlign="right">
                      Actions
                    </VegaTableHeadCell>
                  </VegaTableHeadRow>
                </VegaTableHead>
                <VegaTableBody>
                  {tableData.map((row: MaintenanceMessageRow) => (
                    <VegaTableRow rowKey={row.key} key={row.key}>
                      <VegaTableCell>{row.applications}</VegaTableCell>
                      <VegaTableCell>{row.languages}</VegaTableCell>
                      <VegaTableCell>{row.startDate}</VegaTableCell>
                      <VegaTableCell>{row.endDate}</VegaTableCell>
                      <VegaTableCell>
                        <VegaFlex justifyContent="end">
                          <VegaButtonCircle
                            id={`messageInfo-${row.key}`}
                            icon="fa-regular fa-circle-info"
                            iconColor="text-link"
                            label={`Maintenance Message details`}
                            tooltip={{ disableInteractive: true }}
                            variant="icon-only"
                            size="small"
                            onVegaClick={() => {
                              push(
                                `/${params.merchant}/management/maintenance/${row.id}/details`
                              );
                            }}
                          />
                        </VegaFlex>
                      </VegaTableCell>
                    </VegaTableRow>
                  ))}
                </VegaTableBody>
              </VegaTable>
            </VegaCard>
          ) : (
            <ModalCard
              title="No Maintenance Messages available."
              subTitle="You currently have no maintenance messages setup."
              icon={<WarningExclamation />}
            />
          )}
        </VegaFlex>
      </VegaCard>
    </>
  );
}
