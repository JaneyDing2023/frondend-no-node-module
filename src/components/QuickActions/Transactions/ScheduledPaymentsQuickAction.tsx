"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import QuickAction from "../QuickAction";

export default function ScheduledPaymentsQuickAction() {
  return (
    <QuickAction
      description="lectus nulla at volutpat diam venenatis tellus."
      href=""
      label="Scheduled Payments"
    >
      <BoxedIcon
        backgroundColor="bg-accent7-tertiary"
        color="text-accent7-primary"
        icon="fas fa-money-bills-simple"
      />
    </QuickAction>
  );
}
