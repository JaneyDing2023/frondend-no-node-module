"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerDetailLoading from "@/components/Customer/Details/CustomerDetailLoading";
import { VegaFlex } from "@globalpayments/vega-react";

export default function CustomerLoading() {
  return (
    <VegaFlex direction="col" gap="size-24">
      <PageHeaderLoading />
      <CustomerDetailLoading />
    </VegaFlex>
  );
}
