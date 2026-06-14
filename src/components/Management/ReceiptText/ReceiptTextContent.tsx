"use client";
import { updateReceiptTextConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import PageHeader from "@/components/Common/PageHeader";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaTextarea,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { IReceiptTextForm } from "./ReceiptText.types";
import ReceiptTextProgressModal from "./ReceiptTextProgressModal";

export default function ReceiptTextContent({
  receiptText,
}: {
  receiptText: string;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [error, setError] = useState("Unknown Error Occured");
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const formRef = useRef<HTMLVegaFormElement>(null);

  const handleSubmit = (e: VegaFormCustomEvent<unknown>) => {
    const formData = e.detail as { receiptText: string };
    save(formData.receiptText);
  };

  const save = async (receiptText: string) => {
    setModalOpen(true);
    setProgressState(ProgressState.InProgress);

    const result = await updateReceiptTextConfiguration(
      params.merchant,
      receiptText
    );

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
    } else {
      setProgressState(ProgressState.Failed);
      if (result.message) {
        setError(result.message);
      }
    }
  };

  return (
    <>
      <PageHeaderWithBackButton
        textPrimary="Receipt Text"
        textSecondary="Leave a note at the bottom of each receipt."
        onClick={() => push(`/${params.merchant}/management/`)}
      />
      <VegaCard padding="size-32">
        <VegaFlex direction="col" gap="size-24">
          <PageHeader
            textPrimary="Edit Receipt Text"
            textSecondary="
              Change the message that is displayed below every transaction
              receipt to provide helpful information or a note."
            variant="font-h5"
          />
          <VegaForm
            data-vega-form="receiptTextform"
            ref={formRef}
            onVegaFormSubmit={handleSubmit}
          >
            <VegaFlex direction="col" gap="size-24">
              <VegaCard variant="border" padding="size-24">
                <VegaFlex direction="col" gap="size-16">
                  <VegaFont variant="font-h5">Receipt Text</VegaFont>
                  <VegaTextarea
                    id="receiptText"
                    data-vega-form="receiptText"
                    maxLength={200}
                    showCounter
                    value={receiptText}
                  />
                </VegaFlex>
              </VegaCard>
              <VegaFlex direction="row" justifyContent="end">
                <VegaButton label="Save Changes" type="submit" />
              </VegaFlex>
            </VegaFlex>
          </VegaForm>
        </VegaFlex>
      </VegaCard>
      <ReceiptTextProgressModal
        modalOpen={modalOpen}
        errorText={error}
        progressState={progressState}
        setOpen={(value) => setModalOpen(value)}
        onTryAgain={async () => {
          const formData =
            (await formRef?.current?.getValue()) as IReceiptTextForm;
          save(formData.receiptText);
        }}
      />
    </>
  );
}
