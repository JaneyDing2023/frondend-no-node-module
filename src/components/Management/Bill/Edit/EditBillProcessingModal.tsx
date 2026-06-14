"use client";

import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { BillRoute } from "@/types/routes/BillRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals, not } from "ramda";
import { useEffect, useState } from "react";

export default function EditBillProcessingModal({
  open,
  errorHeader,
  errorText,
  progressState,
  close,
  onTryAgain,
}: {
  open: boolean;
  errorHeader: string;
  errorText?: string;
  progressState: ProgressState;
  onTryAgain: VoidFunction;
  close: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<BillRoute>();
  const basePageSearchParams = useBasePageSearchParams();
  const [modalHeader, setModalHeader] = useState("Edit Bill");
  const [modalSubHeader, setModalSubHeader] = useState(
    "View the status of editing your bill."
  );

  useEffect(() => {
    if (equals(progressState, ProgressState.Succeeded)) {
      setModalHeader("Bill Edited");
      setModalSubHeader(
        'Click "Close" to return to the bill details page, or click "Exit to Search Page" to navigate to the Bills Search page.'
      );
    }
    if (equals(progressState, ProgressState.Failed)) {
      setModalHeader("Bill Edit Failed");
      setModalSubHeader(
        'Click "Try Again" to try saving your changes again. To change or edit bill information, click "Back." To stop editing a bill and go back to the bill details page, click "Cancel."'
      );
    }
    if (equals(progressState, ProgressState.InProgress)) {
      setModalHeader("Edit Bill");
      setModalSubHeader("View the status of editing your bill.");
    }
  }, [progressState]);

  const handleClose = () => {
    push(`/${params.merchant}/management/bills/${params.id}/details`);
    close();
  };

  return (
    <VegaModal
      open={open}
      backdrop="static"
      showCloseButton={not(equals(progressState, ProgressState.InProgress))}
      handleClose={() => {
        handleClose();
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader textPrimary={modalHeader} textSecondary={modalSubHeader} />
      </div>
      {equals(progressState, ProgressState.InProgress) ? (
        <ModalCard
          title="Editing Bill..."
          subTitle="Please stay on this screen while your changes are being saved."
          icon={<VegaLoadingIndicator size="large" />}
        />
      ) : null}
      {equals(progressState, ProgressState.Succeeded) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Successful!"
            subTitle="Your bill changes have been saved."
            icon={<SuccessCircleCheck altText="Success Icon" />}
          />
          <VegaFlex gap="size-12" justifyContent="space-between">
            <VegaButton
              id="bill-edit-success-close"
              label="Close"
              variant="secondary"
              onVegaClick={handleClose}
            />
            <VegaFlex direction="row" justifyContent="end" gap="size-12">
              <VegaButton
                id="bill-edit-success-return-to-search"
                label="Exit to Search Page"
                icon="fa-solid fa-share"
                variant="secondary"
                onVegaClick={() =>
                  push(
                    `/${params.merchant}/management/bills?${basePageSearchParams.toString()}`
                  )
                }
              />
            </VegaFlex>
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {equals(progressState, ProgressState.Failed) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title={errorHeader}
            subTitle={errorText}
            icon={<FailedCircleX altText="Failure Icon" />}
          />
          <VegaFlex direction="row" justifyContent="space-between">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={handleClose}
            />
            <VegaFlex direction="row" justifyContent="end" gap="size-12">
              <VegaButton
                id="bill-edit-failed-back"
                label="Back"
                variant="secondary"
                onVegaClick={close}
              />
              <VegaButton
                id="bill-edit-failed-tryagain"
                label="Try Again"
                icon="fa-solid fa-rotate-right"
                onVegaClick={() => onTryAgain()}
              />
            </VegaFlex>
          </VegaFlex>
        </VegaFlex>
      ) : null}
    </VegaModal>
  );
}
