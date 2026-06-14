"use client";

import PageHeader from "@/components/Common/PageHeader";
import BillDetailsLoading from "@/components/Management/Bill/Details/BillDetailsLoading";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";

export default function BillLoadingPage() {
  return (
    <>
      <VegaBox margin={{ bottom: "size-12" }}>
        <PageHeader
          textPrimary="View Bill"
          textSecondary="Review your bill information."
        />
      </VegaBox>
      <VegaFlex direction="col" gap="size-20">
        <BillDetailsLoading />
      </VegaFlex>
    </>
  );
}
