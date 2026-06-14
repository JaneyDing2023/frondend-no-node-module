"use client";

import CurrencyFormat from "@/components/Common/CurrencyFormat";
import BillDetailButtonCircle from "@/components/ManageBills/BillDetailButtonCircle";
import SearchResultCard from "@/components/SearchResultCard/SearchResultCard";
import SearchResultCardDateLabel from "@/components/SearchResultCard/SearchResultCardDateLabel";
import SearchResultCardIdLabel from "@/components/SearchResultCard/SearchResultCardIdLabel";
import SearchResultCardPersonLabel from "@/components/SearchResultCard/SearchResultCardPersonLabel";
import SearchResultCardTitle from "@/components/SearchResultCard/SearchResultCardTitle";
import SearchResultCardPaymentPlanScheduleTypeLabel from "@/components/Transaction/ScheduledPayment/SearchResultCardPaymentPlanScheduleTypeLabel";
import { usePaymentPlanScheduleTypeToNames } from "@/hooks/usePaymentPlanScheduleTypesToNames";
import { usePaymentPlanTypeToName } from "@/hooks/usePaymentPlanTypeToName";
import { useScheduledPaymentStatusToBackgroundColor } from "@/hooks/useScheduledPaymentStatusToBackgroundColor";
import { useRouter } from "@/i18n/navigation";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { SimpleScheduledPayment } from "@/types/ScheduledPayment.types";
import {
  VegaCard,
  VegaChip,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import { useParams } from "next/navigation";
import { equals, not } from "ramda";
import { useMemo } from "react";
import ScheduledPaymentPlanTypeCardLabel from "./ScheduledPaymentPlanTypeCardLabel";

export default function ScheduledPaymentCard({
  scheduledPayment,
}: {
  scheduledPayment: SimpleScheduledPayment;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const planTypeName = usePaymentPlanTypeToName(scheduledPayment.planType);
  const scheduleType = usePaymentPlanScheduleTypeToNames(
    scheduledPayment.scheduleType
  );
  const statusColor = useScheduledPaymentStatusToBackgroundColor(
    scheduledPayment.status
  );

  const mainTitle = useMemo(
    () => (
      <>
        <VegaChip
          bgColor={statusColor}
          text={scheduledPayment.status}
          textColor="text-secondary"
          size="small"
        ></VegaChip>
        <SearchResultCardTitle>
          {scheduledPayment.billTypeName}
        </SearchResultCardTitle>
        <SearchResultCardIdLabel>{scheduledPayment.id}</SearchResultCardIdLabel>
      </>
    ),
    [
      scheduledPayment.billTypeName,
      scheduledPayment.id,
      scheduledPayment.status,
      statusColor,
    ]
  );

  const amountTitle = useMemo(() => {
    return not(
      equals(
        scheduledPayment.planType,
        PaymentPlanType.RecurringPaymentBillLookup
      )
    ) ? (
      <VegaFlex alignItems="center" gap="size-8">
        <VegaFont color="text-secondary" variant="font-field-label-sm">
          Plan Amount:
        </VegaFont>
        <CurrencyFormat input={scheduledPayment.amount} />
      </VegaFlex>
    ) : null;
  }, [scheduledPayment.amount, scheduledPayment.planType]);

  const secondaryTitle = useMemo(
    () => (
      <>
        <ScheduledPaymentPlanTypeCardLabel>
          {planTypeName}
        </ScheduledPaymentPlanTypeCardLabel>
        {not(
          equals(
            scheduledPayment.planType,
            PaymentPlanType.RecurringPaymentBillLookup
          )
        ) ? (
          <SearchResultCardPaymentPlanScheduleTypeLabel>
            {scheduleType}
          </SearchResultCardPaymentPlanScheduleTypeLabel>
        ) : null}
        <SearchResultCardDateLabel>{`Created on ${format(scheduledPayment.createdDate, "MM-dd-yyyy")}`}</SearchResultCardDateLabel>
        <SearchResultCardPersonLabel>
          {[scheduledPayment.payorFirstName, scheduledPayment.payorLastName]
            .filter((x) => x)
            .join(" ") || "N/A"}
        </SearchResultCardPersonLabel>
      </>
    ),
    [scheduledPayment, scheduleType, planTypeName]
  );

  const amountCollectedTitle = useMemo(() => {
    return (
      <VegaFlex alignItems="center" gap="size-8">
        <VegaFont color="text-secondary" variant="font-field-label-sm">
          Amount Collected:
        </VegaFont>
        <VegaFont variant="font-field-label-em">
          <CurrencyFormat input={scheduledPayment.amountCollected} />
        </VegaFont>
      </VegaFlex>
    );
  }, [scheduledPayment.amountCollected]);

  const actions = useMemo(
    () => (
      <BillDetailButtonCircle
        onClick={() =>
          push(
            `/${params.merchant}/transactions/scheduledpayments/${scheduledPayment.id}/details`
          )
        }
      />
    ),
    [push, params.merchant, scheduledPayment.id]
  );

  return (
    <SearchResultCard
      mainTitleSlot={mainTitle}
      secondaryTitleSlot={secondaryTitle}
      mainSubTitleSlot={amountTitle}
      secondarySubTitleSlot={amountCollectedTitle}
      actionsSlot={actions}
    >
      <VegaCard
        backgroundColor="bg-secondary"
        padding={{
          y: "size-12",
          x: "size-20",
        }}
      >
        <VegaGrid gap="size-20" column={{ S: 1, M: 4 }}>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-field-label-xs-em">
              {scheduledPayment.identifier1Label ?? "ID1"}
            </VegaFont>
            <VegaFont
              style={{ wordBreak: "break-all" }}
              variant="font-field-value-sm"
            >
              {scheduledPayment.id1}
            </VegaFont>
          </VegaFlex>
          {scheduledPayment.identifier2Label ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-xs-em">
                {scheduledPayment.identifier2Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value-sm"
              >
                {scheduledPayment.id2}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {scheduledPayment.identifier3Label ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-xs-em">
                {scheduledPayment.identifier3Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value-sm"
              >
                {scheduledPayment.id3}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {scheduledPayment.identifier4Label ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-xs-em">
                {scheduledPayment.identifier4Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value-sm"
              >
                {scheduledPayment.id4}
              </VegaFont>
            </VegaFlex>
          ) : null}
        </VegaGrid>
      </VegaCard>
    </SearchResultCard>
  );
}
