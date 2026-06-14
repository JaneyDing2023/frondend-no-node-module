"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import QuickAction from "../QuickAction";

export default function BillTypesQuickAction() {
  const params = useParams<MerchantRoute>();
  return (
    <QuickAction
      description="Create or edit bill types your merchant offers."
      href={`/${params.merchant}/management/billtypes`}
      label="Bill Types"
    >
      <BoxedIcon
        backgroundColor="bg-accent8-tertiary"
        color="text-accent8-primary"
        icon="fa-solid fa-triangle-circle-square"
      />
    </QuickAction>
  );
}
