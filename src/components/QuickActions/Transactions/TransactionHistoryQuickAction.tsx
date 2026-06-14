"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import QuickAction from "../QuickAction";

export default function TransactionHistoryQuickAction({
  merchant,
}: {
  merchant: string;
}) {
  return (
    <QuickAction
      description="View, refund, or void processed transactions."
      href={`/${merchant}/transactions/history`}
      label="Transaction History"
    >
      <BoxedIcon
        backgroundColor="bg-accent6-tertiary"
        color="text-accent6-primary"
        icon="fas fa-clock-rotate-left"
      />
    </QuickAction>
  );
}
