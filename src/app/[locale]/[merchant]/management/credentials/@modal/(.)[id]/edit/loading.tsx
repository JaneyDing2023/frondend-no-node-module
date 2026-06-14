"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import EditApiCredentialsLoading from "@/components/Management/ApiCredentials/Edit/EditApiCredentialsLoading";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";

export default function EditApiCredentialsLoadingModal() {
  return (
    <VegaModalWrapper
      showCloseButton={false}
      contentSlot={() => (
        <>
          <div slot="modal-title">
            <PageHeaderLoading />
          </div>
          <EditApiCredentialsLoading />
        </>
      )}
    />
  );
}
