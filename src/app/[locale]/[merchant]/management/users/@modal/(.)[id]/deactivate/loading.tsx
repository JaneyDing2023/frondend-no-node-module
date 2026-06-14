"use client";
import DeactivateUserLoading from "@/components/Management/User/Deactivate/DeactivateUserLoading";
import { VegaModal } from "@globalpayments/vega-react";

export default function DeactivateUserLoadingModalPage() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <DeactivateUserLoading />
    </VegaModal>
  );
}
