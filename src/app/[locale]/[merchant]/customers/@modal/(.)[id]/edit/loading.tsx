"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerEditLoading from "@/components/Customer/Edit/CustomerEditLoading";
import { VegaModal } from "@globalpayments/vega-react";

export default function CustomerModalLoading() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <div slot="modal-title">
        <PageHeaderLoading />
      </div>
      <CustomerEditLoading />
    </VegaModal>
  );
}
