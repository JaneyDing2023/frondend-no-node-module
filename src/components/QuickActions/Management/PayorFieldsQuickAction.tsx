"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import QuickAction from "../QuickAction";

export default function PayorFieldsQuickAction() {
  const params = useParams<MerchantRoute>();
  return (
    <QuickAction
      description="Determine what fields to collect during payment."
      href={`/${params.merchant}/management/payorfields`}
      label="Payor Fields"
    >
      <BoxedIcon
        backgroundColor="bg-accent6-tertiary"
        color="text-accent6-primary"
        icon="fas fa-file-user"
      />
    </QuickAction>
  );
}
