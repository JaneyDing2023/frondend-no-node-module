"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import QuickAction from "../QuickAction";

export default function ReceiptTextQuickAction() {
  const params = useParams<MerchantRoute>();
  return (
    <QuickAction
      description="Leave a note at the bottom of each receipt."
      href={`/${params.merchant}/management/receipttext`}
      label="Receipt Text"
    >
      <BoxedIcon
        backgroundColor="bg-accent7-tertiary"
        color="text-accent7-primary"
        icon="fas fa-receipt"
      />
    </QuickAction>
  );
}
