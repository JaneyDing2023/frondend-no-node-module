"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import QuickAction from "../QuickAction";

export default function UserManagementQuickAction({
  merchant,
}: {
  merchant: string;
}) {
  return (
    <QuickAction
      description="Manage users and their permissions."
      href={`/${merchant}/management/users`}
      label="Users"
    >
      <BoxedIcon
        backgroundColor="bg-accent7-tertiary"
        color="text-accent7-primary"
        icon="fa-solid fa-user"
      />
    </QuickAction>
  );
}
