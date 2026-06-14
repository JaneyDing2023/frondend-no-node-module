"use client";

import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import { useRouter } from "@/i18n/navigation";
import UserRoute from "@/types/routes/UserRoute";
import { VegaButton, VegaFlex } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function EditApiCredentialsSuccess({
  onClose,
}: {
  onClose: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<UserRoute>();
  return (
    <VegaFlex direction="col" gap="size-20">
      <ModalCard
        title="Successful!"
        subTitle="Your API Credentials have been edited."
        icon={<SuccessCircleCheck altText="Success" />}
      />
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButton
          id="edit-credential-success-management"
          label="Exit to Management"
          icon="fa-solid fa-share"
          variant="secondary"
          onVegaClick={() => push(`/${params.merchant}/management/`)}
        />
        <VegaButton
          id="edit-credential-success-close"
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
