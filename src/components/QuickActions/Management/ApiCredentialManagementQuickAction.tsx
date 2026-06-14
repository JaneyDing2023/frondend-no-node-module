"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import QuickAction from "../QuickAction";

export default function ApiCredentialManagementQuickAction({
  merchant,
}: {
  merchant: string;
}) {
  return (
    <QuickAction
      description="Authenticate access with API Credentials."
      href={`/${merchant}/management/credentials`}
      label="API Credentials"
    >
      <BoxedIcon
        backgroundColor="bg-accent2-tertiary"
        color="text-link-visited"
        icon="fas fa-shield-keyhole"
      />
    </QuickAction>
  );
}
