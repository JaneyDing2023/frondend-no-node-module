"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import QuickAction from "../QuickAction";

export default function CustomerSearchQuickAction({
  merchant,
}: {
  merchant: string;
}) {
  return (
    <QuickAction
      description="View and manage customer details."
      href={`/${merchant}/customers`}
      label="Customers"
    >
      <BoxedIcon
        backgroundColor="bg-accent2-tertiary"
        color="text-accent2-primary"
        icon="fa-solid fa-users"
      />
    </QuickAction>
  );
}
