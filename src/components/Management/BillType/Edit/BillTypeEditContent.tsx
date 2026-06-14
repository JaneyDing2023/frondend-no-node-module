"use client";

import { updatePaymentsDisabled } from "@/app/api/BillTypeActions";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import WarningExclamation from "@/components/images/WarningExclamation";
import { useRouter } from "@/i18n/navigation";
import { IBillTypePaymentsDisabledMessage } from "@/types/billTypes";
import { ProgressState } from "@/types/enums/ProgressState";
import { BillTypeRoute } from "@/types/routes/BillTypeRoutes";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaTextarea,
  VegaToggleSwitch,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { IBillTypePaymentsDisabledMessagesForm } from "./BillTypeEditContent.types";
import BillTypeSaveModal from "./BillTypeSaveModal";

export default function BillTypeEditContent({
  billTypeId,
  billTypeName,
  paymentsDisabled,
  paymentsDisabledMessages,
}: {
  billTypeId: number;
  billTypeName: string;
  paymentsDisabled: boolean;
  paymentsDisabledMessages: IBillTypePaymentsDisabledMessage[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [paymentsEnabled, setPaymentsEnabled] = useState(!paymentsDisabled);
  const [error, setError] = useState("Unknown Error Occured");
  const params = useParams<BillTypeRoute>();
  const { push } = useRouter();
  const formRef = useRef<HTMLVegaFormElement>(null);

  const handleBack = () => {
    push(`/${params.merchant}/management/billtypes`);
  };

  const saveChanges = async (detail: IBillTypePaymentsDisabledMessagesForm) => {
    setModalOpen(true);
    setProgressState(ProgressState.InProgress);

    const changes = {
      paymentsDisabled: !detail["paymentsEnabled"],
      paymentsDisabledMessages: detail["paymentsEnabled"]
        ? []
        : Object.entries(detail["languageMessages"]).map(
            ([language, value]) => ({
              billTypeVersionLanguageId: 0,
              language,
              message: value.message,
            })
          ),
    };

    const result = await updatePaymentsDisabled(
      params.merchant,
      billTypeId,
      changes.paymentsDisabled,
      changes.paymentsDisabledMessages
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

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();
    saveChanges(e.detail as IBillTypePaymentsDisabledMessagesForm);
  };

  return (
    <>
      <PageHeaderWithBackButton
        textPrimary={`Edit Bill Type '${billTypeName}'`}
        textSecondary="Enable or disable payment, and add disable messages in multiple languages"
        buttonToolTip="This will discard unsaved changes and return to the previous page."
        onClick={handleBack}
      />
      <VegaForm
        data-vega-form="paymentsDisabledForm"
        ref={formRef}
        onVegaFormSubmit={handleSubmit}
      >
        <VegaFlex gap="size-32" direction="col">
          <VegaCard padding="size-24">
            <VegaFlex
              gap="size-16"
              alignItems="center"
              justifyContent="space-between"
            >
              <VegaFlex direction="col" gap="size-4">
                <VegaFont variant="font-h5">Accept Payments</VegaFont>
                <VegaFont variant="font-footnote1-short" color="text-secondary">
                  If enabled, users can pay bills of this bill type. If
                  disabled, users will see the message you supply.
                </VegaFont>
              </VegaFlex>
              <VegaToggleSwitch
                data-vega-form="paymentsEnabled"
                label={paymentsEnabled ? "Enabled" : "Disabled"}
                value={paymentsEnabled}
                onVegaChange={async (e) => setPaymentsEnabled(e.detail)}
              />
            </VegaFlex>
          </VegaCard>
          {paymentsEnabled ? null : (
            <VegaCard padding="size-24">
              <VegaFlex gap="size-16" direction="col">
                <VegaFlex
                  gap="size-16"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <VegaFlex direction="col" gap="size-4">
                    <VegaFont variant="font-h5">Disabled Message</VegaFont>
                    <VegaFont
                      variant="font-footnote1-short"
                      color="text-secondary"
                    >
                      Add a message to display when the bill type is disabled
                      for payment.
                    </VegaFont>
                  </VegaFlex>
                </VegaFlex>
                <VegaFlex gap="size-16" direction="col">
                  {paymentsDisabledMessages.length > 0 ? (
                    <VegaForm data-vega-form="languageMessages">
                      <VegaFlex direction="col" gap="size-16">
                        {paymentsDisabledMessages.map((language) => (
                          <VegaForm
                            data-vega-form={language.language}
                            key={language.language}
                          >
                            <VegaCard variant="border" padding="size-24">
                              <VegaFlex direction="col" gap="size-16">
                                <VegaFlex
                                  gap="size-16"
                                  alignItems="center"
                                  justifyContent="space-between"
                                >
                                  <VegaFlex direction="col" gap="size-4">
                                    <VegaFont variant="font-h6">{`Message - ${language.language}`}</VegaFont>
                                  </VegaFlex>
                                </VegaFlex>
                                <VegaTextarea
                                  id={`message-${language.language}`}
                                  data-vega-form="message"
                                  placeholder="Enter your message here"
                                  maxLength={100}
                                  required={true}
                                  showCounter={true}
                                  value={language.message ?? ""}
                                />
                              </VegaFlex>
                            </VegaCard>
                          </VegaForm>
                        ))}
                      </VegaFlex>
                    </VegaForm>
                  ) : (
                    <VegaFlex direction="col" alignItems="center">
                      <VegaBox padding="size-32">
                        <WarningExclamation />
                      </VegaBox>
                      <VegaFont variant="font-field-label-lg-em">
                        No disabled message available.
                      </VegaFont>
                      <VegaFont>
                        No language variants have been configured for this bill
                        type.
                      </VegaFont>
                    </VegaFlex>
                  )}
                </VegaFlex>
              </VegaFlex>
            </VegaCard>
          )}
          <VegaBox padding={{ x: "size-32" }}>
            <VegaFlex justifyContent="end">
              <VegaButton
                type="submit"
                variant="primary"
                label="Save Changes"
              />
            </VegaFlex>
          </VegaBox>
        </VegaFlex>
      </VegaForm>
      <BillTypeSaveModal
        modalOpen={modalOpen}
        billTypeName={billTypeName}
        paymentsDisabled={!paymentsEnabled}
        errorText={error}
        progressState={progressState}
        setOpen={(value) => setModalOpen(value)}
        onTryAgain={async () =>
          saveChanges(
            (await formRef.current?.getValue()) as IBillTypePaymentsDisabledMessagesForm
          )
        }
      />
    </>
  );
}
