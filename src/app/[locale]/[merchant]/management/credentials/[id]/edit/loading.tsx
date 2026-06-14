"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import EditApiCredentialsLoading from "@/components/Management/ApiCredentials/Edit/EditApiCredentialsLoading";
import { VegaFlex } from "@globalpayments/vega-react";

export function EditApiCredentialsLoadingPage() {
  return (
    <VegaFlex direction="col" gap="size-24">
      <PageHeaderLoading />
      <EditApiCredentialsLoading />
    </VegaFlex>
  );
}
