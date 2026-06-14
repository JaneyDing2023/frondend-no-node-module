"use client";
import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals, not } from "ramda";
import { useEffect, useState } from "react";

export default function BillTypeSaveModal({
  modalOpen,
  billTypeName,
  paymentsDisabled,
  errorText,
  progressState,
  setOpen,
  onTryAgain,
}: {
  modalOpen: boolean;
  billTypeName: string;
  paymentsDisabled: boolean;
  errorText: string;
  progressState: ProgressState;
  setOpen: (val: boolean) => void;
  onTryAgain: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  const [modalHeader, setModalHeader] = useState(`Edit ${billTypeName}`);
  const [modalSubHeader, setModalSubHeader] = useState(
    "View the status of editing your bill type"
  );

  useEffect(() => {
    if (equals(progressState, ProgressState.Succeeded)) {
      setModalHeader(`Edited ${billTypeName}`);
      setModalSubHeader(
        'Click "Close" to return to the Manage Bill Types page, or click "Exit to Management" to navigate to the management dashboard.'
      );
    }
    if (equals(progressState, ProgressState.Failed)) {
      setModalHeader(`Edit ${billTypeName} Failed`);
      setModalSubHeader(
        'Click "Try Again" to try saving your changes again. To change or edit bill type information, click "Back." To stop editing a bill type and go back to the Manage Bill Types page, click "Cancel."'
      );
    }
    if (equals(progressState, ProgressState.InProgress)) {
      setModalHeader(`Edit ${billTypeName}`);
      setModalSubHeader("View the status of editing your bill type");
    }
  }, [billTypeName, progressState]);

  return (
    <VegaModal
      open={modalOpen}
      backdrop="static"
      showCloseButton={not(equals(progressState, ProgressState.InProgress))}
      handleClose={() => {
        push(`/${params.merchant}/management/billtypes`);
        setOpen(false);
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader textPrimary={modalHeader} textSecondary={modalSubHeader} />
      </div>
      {equals(progressState, ProgressState.InProgress) ? (
        <ModalCard
          title="Editing bill type..."
          subTitle="Please stay on this screen while your changes are being saved."
          icon={<VegaLoadingIndicator size="large" />}
        />
      ) : null}
      {equals(progressState, ProgressState.Succeeded) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Successful!"
            subTitle={`Payment is now ${paymentsDisabled ? "disabled" : "enabled"} for ${billTypeName}, and your configuration has been saved.`}
            icon={<SuccessCircleCheck altText="Success Icon" />}
          />
          <VegaFlex direction="row" gap="size-12" justifyContent="end">
            <VegaButton
              id="payor-fields-edit-management"
              label="Exit to Management"
              icon="fa-solid fa-share"
              variant="secondary"
              onVegaClick={() => push(`/${params.merchant}/management/`)}
            />
            <VegaButton
              id="payor-fields-edit-close"
              label="Close"
              onVegaClick={() => {
                setOpen(false);
                push(`/${params.merchant}/management/billtypes`);
              }}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {equals(progressState, ProgressState.Failed) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Oops! We ran into a snag!"
            subTitle={errorText}
            icon={<FailedCircleX altText="Failure Icon" />}
          />
          <VegaFlex direction="row" justifyContent="space-between">
            <VegaButton
              id="payor-fields-edit-failed-cancel"
              label="Cancel"
              variant="secondary"
              onVegaClick={() => push(`/${params.merchant}/management/`)}
            />
            <VegaFlex justifyContent="end" gap="size-8">
              <VegaButton
                id="payor-fields-edit-failed-back"
                label="Back"
                variant="secondary"
                onVegaClick={() => setOpen(false)}
                icon="fa-solid fa-chevron-left"
              />
              <VegaButton
                id="payor-fields-edit-failed-tryagain"
                label="Try Again"
                icon="fa-solid fa-rotate-right"
                onVegaClick={onTryAgain}
              />
            </VegaFlex>
          </VegaFlex>
        </VegaFlex>
      ) : null}
    </VegaModal>
  );
}
