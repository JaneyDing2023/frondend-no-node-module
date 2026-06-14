"use client";

import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import QuickAction from "../QuickAction";

export default function BillUploadQuickAction() {
  const params = useParams<MerchantRoute>();
  return (
    <QuickAction
      description="Add bills in bulk right from your local files."
      href={`/${params.merchant}/management/billupload`}
      label="Upload Bills"
    >
      <BoxedIcon
        backgroundColor="bg-accent4-secondary"
        color="text-accent10-primary"
        icon="fa-solid fa-up-from-line"
      />
    </QuickAction>
  );
}
