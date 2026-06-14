"use client";

import { useDateDifference } from "@/hooks/useDateDifference";
import { IMerchantBill } from "@/types/Bill.types";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import BillStatusChip from "../BillStatusChip/BillStatusChip";
import CurrencyFormat from "../Common/CurrencyFormat";
import PageHeader from "../Common/PageHeader";

export default function BillDisplay({ bill }: { bill?: IMerchantBill }) {
  const dueDateDifference = useDateDifference(
    bill?.dueDate,
    new Date(),
    "days"
  );
  const paidDateDifference = useDateDifference(
    bill?.paidInFullDate,
    new Date(),
    "days"
  );

  return (
    <VegaFlex direction="col" gap="size-16">
      <VegaFlex direction="row" justifyContent="space-between">
        <VegaFlex direction="col" gap="size-12">
          <VegaFlex gap="size-12" direction="row" alignItems="center">
            <BillStatusChip status={bill?.billStatus} />
            <VegaFont variant="font-field-label-em">{bill?.billType}</VegaFont>
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            {bill?.dueDate ? (
              <VegaFlex gap="size-8">
                <VegaIcon
                  icon="fa-sharp fa-light fa-calendar-clock"
                  color="text-secondary"
                />
                <VegaFont variant="font-footnote1-short" color="text-secondary">
                  {`${format(
                    bill.dueDate,
                    "MM/dd/yyyy"
                  )} (due ${dueDateDifference})`}
                </VegaFont>
              </VegaFlex>
            ) : null}
            <VegaFlex gap="size-8">
              <VegaIcon
                icon="fa-sharp fa-light fa-user"
                color="text-secondary"
              />
              <VegaFont variant="font-footnote1-short" color="text-secondary">
                {bill?.obligorFullName ||
                  `${bill?.customer?.firstName ?? ""} ${bill?.customer?.lastName ?? ""}`.trim() ||
                  "N/A"}
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
        </VegaFlex>
      </VegaFlex>
      <VegaCard
        padding={{ x: "size-20", y: "size-12" }}
        backgroundColor="bg-primary"
        variant="border"
      >
        <VegaFlex direction="row" justifyContent="space-between">
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-field-label-em">
              Total Amount
            </VegaFont>
            <VegaFont variant="font-field-label-lg-em">
              <CurrencyFormat input={Number(bill?.requiredAmount ?? 0)} />
            </VegaFont>
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-field-label-em">
              Amount Paid
            </VegaFont>
            <VegaFont variant="font-field-label-lg-em">
              <CurrencyFormat input={bill?.netAmountPaid ?? 0} />
            </VegaFont>
          </VegaFlex>
          <VegaFlex direction="col" gap="size-8">
            <VegaFont color="text-secondary" variant="font-field-label-em">
              Remaining Amount
            </VegaFont>
            <VegaFont variant="font-field-label-lg-em">
              <CurrencyFormat
                input={
                  Number(bill?.requiredAmount ?? 0) - (bill?.netAmountPaid ?? 0)
                }
              />
            </VegaFont>
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
      <VegaCard
        padding={{ x: "size-20", y: "size-12" }}
        backgroundColor="bg-primary"
        variant="border"
      >
        <PageHeader
          textPrimary="Bill Details"
          textSecondary=""
          variant="font-h6"
        />
        <VegaFlex direction="col" gap="size-20">
          {bill?.identifier1Label && !bill?.id1IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-em">
                {bill?.identifier1Label ?? "ID1"}
              </VegaFont>
              <VegaFont variant="font-field-value-sm">
                {bill?.id1 || ""}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {bill?.identifier2Label && !bill.id2IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-em">
                {bill?.identifier2Label ?? "ID2"}
              </VegaFont>
              <VegaFont variant="font-field-value-sm">
                {bill?.id2 || ""}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {bill?.identifier3Label && !bill?.id3IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-em">
                {bill?.identifier3Label ?? "ID3"}
              </VegaFont>
              <VegaFont variant="font-field-value-sm">
                {bill?.id3 || ""}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {bill?.identifier4Label && !bill?.id4IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-em">
                {bill?.identifier4Label ?? "ID4"}
              </VegaFont>
              <VegaFont variant="font-field-value-sm">
                {bill?.id4 || ""}
              </VegaFont>
            </VegaFlex>
          ) : null}
        </VegaFlex>
      </VegaCard>
      {bill?.paidInFullDate ? (
        <VegaFlex gap="size-8">
          <VegaFont variant="font-footnote1-short" color="text-secondary">
            Paid in full on
          </VegaFont>
          <VegaIcon
            icon="fa-sharp fa-light fa-calendar-clock"
            color="text-secondary"
          />
          <VegaFont variant="font-footnote1-short" color="text-secondary">
            {`${format(
              bill?.paidInFullDate,
              "MM/dd/yyyy hh:mm aa"
            )} (${paidDateDifference})`}
          </VegaFont>
        </VegaFlex>
      ) : null}
    </VegaFlex>
  );
}
