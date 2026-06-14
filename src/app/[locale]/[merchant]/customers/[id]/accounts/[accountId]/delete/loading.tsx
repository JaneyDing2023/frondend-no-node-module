"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerAccountDeleteLoading from "@/components/Customer/Account/Delete/CustomerAccountDeleteLoading";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";

export default function CustomerAccountLoading() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeaderLoading />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <CustomerAccountDeleteLoading />
      </VegaFlex>
    </>
  );
}
