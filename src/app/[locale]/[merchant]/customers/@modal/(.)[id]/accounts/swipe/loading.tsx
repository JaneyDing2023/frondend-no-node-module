"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerAccountLoading from "@/components/Customer/Account/CustomerAccountLoading";
import { VegaBox, VegaFlex, VegaModal } from "@globalpayments/vega-react";

export default function CustomerAccountSwipeModalLoading() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerAccountLoading />
      </VegaFlex>
    </VegaModal>
  );
}
