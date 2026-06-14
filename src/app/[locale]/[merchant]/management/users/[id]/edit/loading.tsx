"use client";

import PageHeaderLoading from "@/components/Common/PageHeaderLoading";
import UserEditLoading from "@/components/Management/User/Edit/UserEditLoading";
import { VegaFlex } from "@globalpayments/vega-react";

export default function UserLoading() {
  return (
    <>
      <VegaFlex direction="col" gap="size-24">
        <PageHeaderLoading />
        <UserEditLoading />
      </VegaFlex>
    </>
  );
}
