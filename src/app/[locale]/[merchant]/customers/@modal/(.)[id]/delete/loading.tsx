"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerDeleteLoading from "@/components/Customer/Delete/CustomerDeleteLoading";
import { VegaBox, VegaFlex, VegaModal } from "@globalpayments/vega-react";

export default function CustomerModalLoading() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerDeleteLoading />
      </VegaFlex>
    </VegaModal>
  );
}
