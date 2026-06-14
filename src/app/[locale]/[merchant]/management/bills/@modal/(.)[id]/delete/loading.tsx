"use client";
import DeleteBillLoading from "@/components/Management/Bill/Delete/DeleteBillLoading";
import { VegaModal } from "@globalpayments/vega-react";


export default function DeleteBillLoadingModalPage() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <DeleteBillLoading />
    </VegaModal>
  );
}