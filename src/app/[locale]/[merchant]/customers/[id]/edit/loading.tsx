"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerEditLoading from "@/components/Customer/Edit/CustomerEditLoading";
import { VegaFlex } from "@globalpayments/vega-react";

export default function CustomerLoading() {
  return (
    <>
      <VegaFlex direction="col" gap="size-24">
        <PageHeaderLoading />
        <CustomerEditLoading />
      </VegaFlex>
    </>
  );
}
