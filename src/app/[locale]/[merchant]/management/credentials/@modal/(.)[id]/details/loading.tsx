"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import UserDetailsLoading from "@/components/Management/User/detail/UserDetailLoading";
import { VegaModal } from "@globalpayments/vega-react";

export default function ApiCredentialsDetailsModalLoadingPage() {
  return (
    <VegaModal open={true} backdrop="static" showCloseButton={false}>
      <div slot="modal-title">
        <PageHeaderLoading />
      </div>
      <UserDetailsLoading />
    </VegaModal>
  );
}
