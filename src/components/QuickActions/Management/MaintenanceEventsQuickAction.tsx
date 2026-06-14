"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import QuickAction from "../QuickAction";

export default function MaintenanceEventsQuickAction() {
  const params = useParams<MerchantRoute>();
  return (
    <QuickAction
      description="Inform users about upcoming maintenance"
      href={`/${params.merchant}/management/maintenance`}
      label="Maintenance Events"
    >
      <BoxedIcon
        backgroundColor="bg-table-selected-row"
        color="text-link"
        icon="fa-solid fa-wrench"
      />
    </QuickAction>
  );
}
