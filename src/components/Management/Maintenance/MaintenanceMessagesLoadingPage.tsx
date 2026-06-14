"use client";

import PageHeader from "@/components/Common/PageHeader";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function MaintenanceMessagesLoadingPage() {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  return (
    <>
      <PageHeaderWithBackButton
        textPrimary="Maintenance Events"
        textSecondary="Inform users of upcoming maintenance."
        onClick={() => push(`/${params.merchant}/management`)}
      />
      <VegaCard padding="size-32">
        <VegaFlex gap="size-24" direction="col">
          <VegaFlex
            gap="size-16"
            justifyContent="space-between"
            alignItems="center"
          >
            <PageHeader
              textPrimary="Maintenance Messages"
              textSecondary="Add, edit, or delete maintenance messages in multiple languages."
              variant="font-h5"
            />
            <VegaSkeleton
              animated={true}
              type="ellipse"
              height="40px"
              width="286px"
            />
          </VegaFlex>
          <VegaCard variant="border" style={{ overflow: "hidden" }}>
            <VegaSkeleton type="table" animated={true} />
          </VegaCard>
        </VegaFlex>
      </VegaCard>
    </>
  );
}
