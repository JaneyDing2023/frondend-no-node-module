"use client";

import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals, not } from "ramda";
import { useEffect, useState } from "react";

export default function EditFutureDatedTransactionProcessingModal({
  open,
  errorText,
  progressState,
  onTryAgain,
}: {
  open: boolean;
  errorText: string;
  progressState: ProgressState;
  onTryAgain: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();
  const setLoadingIndicator = useSetLoadingIndicator();
  const basePageSearchParams = useBasePageSearchParams();

  const [modalHeader, setModalHeader] = useState("Edit Future Dated Payment");
  const [modalSubHeader, setModalSubHeader] = useState(
    "View the status of editing your payment."
  );

  useEffect(() => {
    if (equals(progressState, ProgressState.Succeeded)) {
      setModalHeader("Edited Payment");
      setModalSubHeader(
        "Click “Close” to return to the Transaction Details page, or click “Exit to Transactions” to navigate to the Transactions dashboard."
      );
    }
    if (equals(progressState, ProgressState.Failed)) {
      setModalHeader("Edit Payment Failed");
      setModalSubHeader(
        'Click "Try Again" to try saving your changes again. To stop editing and go back to the previous page, click "Cancel."'
      );
    }
    if (equals(progressState, ProgressState.InProgress)) {
      setModalHeader("Edit Future Dated Payment");
      setModalSubHeader("View the status of editing your payment.");
    }
  }, [progressState]);

  const handleClose = () => {
    if (equals(progressState, ProgressState.Succeeded)) {
      setLoadingIndicator(true, "Loading Detail...");
      push(`/${params.merchant}/transactions/futuredated/${params.id}/details`);
    }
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
          title="Editing payment..."
          subTitle="Please stay on this screen while your changes are being saved."
          icon={<VegaLoadingIndicator size="large" />}
        />
      ) : null}
      {equals(progressState, ProgressState.Succeeded) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Successful!"
            subTitle="Your payment changes have been saved."
            icon={<SuccessCircleCheck altText="Success Icon" />}
          />
          <VegaFlex direction="row" justifyContent="end" gap="size-12">
            <VegaButton
              id="futuredated-edit-success-return-to-transaction"
              label="Exit to Search"
              icon="fa-solid fa-share"
              variant="secondary"
              onVegaClick={() => {
                setLoadingIndicator(true, "Loading Search Page...");
                push(
                  `/${params.merchant}/transactions/futuredated?${basePageSearchParams.toString()}`
                );
              }}
            />
            <VegaButton
              id="futuredated-edit-success-close"
              label="Close"
              onVegaClick={handleClose}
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
          <VegaFlex direction="row" justifyContent="end" gap="size-12">
            <VegaButton
              id="futuredated-edit-failed-cancel"
              label="Cancel"
              variant="secondary"
              onVegaClick={() => {
                setLoadingIndicator(true, "Loading Detail...");
                push(
                  `/${params.merchant}/transactions/futuredated/${params.id}/details`
                );
              }}
            />
            <VegaButton
              id="futuredated-edit-failed-tryagain"
              label="Try Again"
              icon="fa-solid fa-rotate-right"
              onVegaClick={() => onTryAgain()}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
    </VegaModal>
  );
}
