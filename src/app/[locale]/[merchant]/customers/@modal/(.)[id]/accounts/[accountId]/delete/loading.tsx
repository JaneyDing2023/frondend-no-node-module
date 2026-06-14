"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerAccountDeleteLoading from "@/components/Customer/Account/Delete/CustomerAccountDeleteLoading";
import { VegaBox, VegaFlex, VegaModal } from "@globalpayments/vega-react";

export default function CustomerAccountModalLoading() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerAccountDeleteLoading />
      </VegaFlex>
    </VegaModal>
  );
}
