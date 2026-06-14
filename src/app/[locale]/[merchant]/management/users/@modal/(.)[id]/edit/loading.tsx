"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import UserEditLoading from "@/components/Management/User/Edit/UserEditLoading";

import { VegaModal } from "@globalpayments/vega-react";

export default function EditModalLoading() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <div slot="modal-title">
        <PageHeaderLoading />
      </div>
      <UserEditLoading />
    </VegaModal>
  );
}
