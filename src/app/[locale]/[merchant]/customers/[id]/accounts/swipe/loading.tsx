"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerAccountLoading from "@/components/Customer/Account/CustomerAccountLoading";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerAccountSwipeLoading() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerAccountLoading />
      </VegaFlex>
    </>
  );
}
