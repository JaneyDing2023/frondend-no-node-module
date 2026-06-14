"use client";

import { useBillStatusToBackgroundColor } from "@/hooks/useBillStatusToBackgroundColor";
import { useBillStatusToDescription } from "@/hooks/useBillStatusToDescription";
import { useBillStatusToWords } from "@/hooks/useBillStatusToWords";
import { BillStatus } from "@/types/Bill.types";
import { VegaChip, VegaTooltip } from "@globalpayments/vega-react";

export default function BillStatusChip({ status }: { status?: BillStatus }) {
  const billStatus = useBillStatusToWords(status);
  const statusTip = useBillStatusToDescription(status);
  const chipBg = useBillStatusToBackgroundColor(status);

  return (
    <VegaTooltip text={statusTip} disableInteractive={true}>
      <VegaChip
        bgColor={chipBg}
        text={billStatus}
        textColor="text-secondary"
        size="small"
      ></VegaChip>
    </VegaTooltip>
  );
}
