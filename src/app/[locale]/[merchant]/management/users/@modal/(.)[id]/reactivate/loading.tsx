"use client";
import ReactivateUserLoading from "@/components/Management/User/Reactivate/ReactivateUserLoading";
import { VegaModal } from "@globalpayments/vega-react";

export default function ReactivateUserLoadingModalPage() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <ReactivateUserLoading />
    </VegaModal>
  );
}
