"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import QuickAction from "../QuickAction";

export default function FutureDatedTransactionsQuickAction({
  merchant,
}: {
  merchant: string;
}) {
  return (
    <QuickAction
      description="Review and adjust upcoming payments."
      href={`/${merchant}/transactions/futuredated`}
      label="Future Dated Transactions"
    >
      <BoxedIcon
        backgroundColor="bg-accent8-tertiary"
        color="text-accent8-primary"
        icon="fas fa-hourglass-clock"
      />
    </QuickAction>
  );
}
