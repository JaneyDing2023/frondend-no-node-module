"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerDeleteLoading from "@/components/Customer/Delete/CustomerDeleteLoading";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerLoading() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerDeleteLoading />
      </VegaFlex>
    </>
  );
}
