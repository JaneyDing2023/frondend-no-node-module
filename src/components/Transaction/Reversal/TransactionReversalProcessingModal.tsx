"use client";

import { revalidateTransactionHistory } from "@/app/api/TransactionActions";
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

export default function TransactionReversalProcessingModal({
  open,
  errorMessage,
  progressState,
  reversalTypeName,
  close,
  onTryAgain,
}: {
  open: boolean;
  errorMessage?: string;
  progressState: ProgressState;
  reversalTypeName: string;
  onTryAgain: VoidFunction;
  close: VoidFunction;
}) {
  const setLoadingIndicator = useSetLoadingIndicator();
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();
  const [modalHeader, setModalHeader] = useState(
    `${reversalTypeName} Transaction`
  );
  const [modalSubHeader, setModalSubHeader] = useState(
    `View the status of ${reversalTypeName.toLowerCase()}ing your transaction.`
  );
  const basePageSearchParams = useBasePageSearchParams();

  useEffect(() => {
    if (equals(progressState, ProgressState.Succeeded)) {
      setModalHeader(`Transaction ${reversalTypeName}ed`);
      setModalSubHeader(
        `Click "Close" to return to the View Transaction page, or click "Exit to Transactions" to navigate to the Transactions dashboard.`
      );
    }
    if (equals(progressState, ProgressState.Failed)) {
      setModalHeader(`${reversalTypeName} Failed`);
      setModalSubHeader(
        `Click "Try Again" to try ${reversalTypeName.toLowerCase()}ing your transaction again. To stop ${reversalTypeName.toLowerCase()}ing and go back to the previous page, click "Cancel".`
      );
    }
    if (equals(progressState, ProgressState.InProgress)) {
      setModalHeader(`${reversalTypeName} Transaction`);
      setModalSubHeader(
        `View the status of ${reversalTypeName.toLowerCase()}ing your transaction.`
      );
    }
  }, [progressState, reversalTypeName]);

  const handleClose = async () => {
    setLoadingIndicator(true);
    await revalidateTransactionHistory(params.merchant, params.id);
    push(`/${params.merchant}/transactions/history/${params.id}/details`);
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
          title={`Processing ${reversalTypeName.toLowerCase()}...`}
          subTitle="Please stay on this screen while your reversal request is processed."
          icon={<VegaLoadingIndicator size="large" />}
        />
      ) : null}
      {equals(progressState, ProgressState.Succeeded) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Successful!"
            subTitle={`Your transaction has been ${reversalTypeName.toLowerCase()}ed.`}
            icon={<SuccessCircleCheck altText="Success" />}
          />
          <VegaFlex justifyContent="end" gap="size-12">
            <VegaButton
              label="Exit to Transactions"
              icon="fa-solid fa-share"
              variant="secondary"
              onVegaClick={async () => {
                setLoadingIndicator(true);
                await revalidateTransactionHistory(params.merchant, params.id);
                push(
                  `/${
                    params.merchant
                  }/transactions/history?${basePageSearchParams.toString()}`
                );
              }}
            />
            <VegaButton
              label="Close"
              variant="primary"
              onVegaClick={handleClose}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {equals(progressState, ProgressState.Failed) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Oops! We ran into a snag!"
            subTitle={errorMessage}
            icon={<FailedCircleX altText="Failed" />}
          />
          <VegaFlex justifyContent="end" gap="size-12">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={close}
            />
            <VegaButton
              label="Try Again"
              variant="primary"
              icon="fa-solid fa-rotate-right"
              onVegaClick={onTryAgain}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
    </VegaModal>
  );
}
