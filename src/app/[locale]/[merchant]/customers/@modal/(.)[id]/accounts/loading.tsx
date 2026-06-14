"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerAccountDisplayLoading from "@/components/Customer/Account/List/CustomerAccountDisplayLoading";
import { VegaBox, VegaFlex, VegaModal } from "@globalpayments/vega-react";

export default function CustomerAccountsLoading() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerAccountDisplayLoading />
      </VegaFlex>
    </VegaModal>
  );
}
