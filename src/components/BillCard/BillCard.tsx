import { BillStatus, IBill } from "@/types/Bill.types";
import {
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaIcon,
  VegaTooltip,
} from "@globalpayments/vega-react";

import { useBillStatusToDescription } from "@/hooks/useBillStatusToDescription";
import { useDateDifference } from "@/hooks/useDateDifference";
import { format } from "date-fns";
import { equals } from "ramda";
import { ReactNode, useMemo } from "react";
import BillStatusChip from "../BillStatusChip/BillStatusChip";
import CurrencyFormat from "../Common/CurrencyFormat";
import SearchResultCard from "../SearchResultCard/SearchResultCard";
import SearchResultCardDateLabel from "../SearchResultCard/SearchResultCardDateLabel";
import SearchResultCardTitle from "../SearchResultCard/SearchResultCardTitle";

export default function BillCard({
  bill,
  actionsSlot,
  secondaryTitleSlot,
  secondarySubTitleSlot,
}: {
  bill: IBill;
  actionsSlot: ReactNode;
  secondaryTitleSlot?: ReactNode;
  secondarySubTitleSlot?: ReactNode;
}) {
  const statusTip = useBillStatusToDescription(bill.billStatus);
  const difference = useDateDifference(bill.dueDate, new Date(), "days");
  const amountTitle = useMemo(() => {
    if (secondaryTitleSlot) {
      return secondaryTitleSlot;
    }

    const amount = Number(bill.requiredAmount ?? 0) - (bill.netAmountPaid ?? 0);

    if (equals(BillStatus.OverPaid, bill.billStatus)) {
      return <CurrencyFormat input={-Math.abs(Number(amount))} />;
    }

    return <CurrencyFormat input={Number(amount)} />;
  }, [
    bill.requiredAmount,
    bill.billStatus,
    bill.netAmountPaid,
    secondaryTitleSlot,
  ]);

  const mainTitle = useMemo(
    () => (
      <>
        <VegaTooltip text={statusTip} disableInteractive={true}>
          <BillStatusChip status={bill.billStatus} />
        </VegaTooltip>
        <SearchResultCardTitle>{bill.billType}</SearchResultCardTitle>
      </>
    ),
    [bill.billStatus, bill.billType, statusTip]
  );

  const secondarySubTitle = useMemo(
    () => (
      <>
        {bill.dueDate ? (
          <SearchResultCardDateLabel>{`${format(bill.dueDate, "MM/dd/yyyy")} (due ${difference})`}</SearchResultCardDateLabel>
        ) : null}
        {bill.obligorFullName ? (
          <VegaFlex gap="size-8">
            <VegaIcon icon="fa-sharp fa-light fa-user" color="text-secondary" />
            <VegaFont variant="font-footnote1-short" color="text-secondary">
              {bill?.obligorFullName}
            </VegaFont>
          </VegaFlex>
        ) : null}
      </>
    ),
    [bill.dueDate, difference, bill.obligorFullName]
  );

  return (
    <SearchResultCard
      mainTitleSlot={mainTitle}
      secondaryTitleSlot={secondarySubTitle}
      mainSubTitleSlot={amountTitle}
      secondarySubTitleSlot={secondarySubTitleSlot}
      actionsSlot={actionsSlot}
    >
      <VegaCard
        backgroundColor="bg-secondary"
        padding={{
          y: "size-12",
          x: "size-20",
        }}
      >
        <VegaGrid gap="size-20" column={{ S: 1, M: 4 }}>
          {!bill.id1IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-xs-em">
                {bill.identifier1Label ?? "ID1"}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value-sm"
              >
                {bill.id1}
              </VegaFont>
            </VegaFlex>
          ) : null}

          {bill.identifier2Label && !bill.id2IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-xs-em">
                {bill.identifier2Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value-sm"
              >
                {bill.id2}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {bill.identifier3Label && !bill.id3IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-xs-em">
                {bill.identifier3Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value-sm"
              >
                {bill.id3}
              </VegaFont>
            </VegaFlex>
          ) : null}
          {bill.identifier4Label && !bill.id4IsSearchOnly ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-secondary" variant="font-field-label-xs-em">
                {bill.identifier4Label}
              </VegaFont>
              <VegaFont
                style={{ wordBreak: "break-all" }}
                variant="font-field-value-sm"
              >
                {bill.id4}
              </VegaFont>
            </VegaFlex>
          ) : null}
        </VegaGrid>
      </VegaCard>
    </SearchResultCard>
  );
}
