"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import QuickAction from "../QuickAction";

export default function FormsQuickAction() {
  const params = useParams<MerchantRoute>();
  return (
    <QuickAction
      description="View, download, and print documents."
      href={`/${params.merchant}/management/forms`}
      label="Forms"
    >
      <BoxedIcon
        backgroundColor="bg-accent6-tertiary"
        color="text-accent6-primary"
        icon="fa-solid fa-square-list"
      />
    </QuickAction>
  );
}
