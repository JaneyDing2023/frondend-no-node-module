"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import QuickAction from "../QuickAction";

export default function ManageBillQuickAction() {
  const params = useParams<MerchantRoute>();
  return (
    <QuickAction
      description="Add new bills, or perform actions on existing ones."
      href={`/${params.merchant}/management/bills`}
      label="Manage Bills"
    >
      <BoxedIcon
        backgroundColor="bg-accent5-tertiary"
        color="text-accent5-primary"
        icon="fa-solid fa-pen-to-square"
      />
    </QuickAction>
  );
}
