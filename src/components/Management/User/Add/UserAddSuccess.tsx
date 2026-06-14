"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";

export default function UserAddSuccess({ onClose }: { onClose: VoidFunction }) {
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Successful!"
        subTitle="Your user has been added."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButton
          label="Exit to Management"
          icon="fa-solid fa-share"
          variant="secondary"
          onVegaClick={() => push(`/${params.merchant}/management/`)}
        />
        <VegaButton
          label="Close"
          variant="primary"
          onVegaClick={() => {
            onClose();
          }}
        />
      </VegaFlex>
    </VegaFlex>
  );
}
