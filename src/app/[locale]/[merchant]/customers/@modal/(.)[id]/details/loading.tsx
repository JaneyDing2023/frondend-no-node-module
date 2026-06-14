"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import CustomerDetailLoading from "@/components/Customer/Details/CustomerDetailLoading";
import { VegaModal } from "@globalpayments/vega-react";

export default function CustomerModalLoading() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <div slot="modal-title">
        <PageHeaderLoading />
      </div>
      <CustomerDetailLoading />
    </VegaModal>
  );
}
