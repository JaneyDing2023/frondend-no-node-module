"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerAccountDisplayLoading from "@/components/Customer/Account/List/CustomerAccountDisplayLoading";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerAccountsLoading() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerAccountDisplayLoading />
      </VegaFlex>
    </>
  );
}
