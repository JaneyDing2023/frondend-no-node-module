"use client";

import { getPaymentPlanContract } from "@/app/api/FormActions";
import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { useFile, useSetFile } from "@/hooks/useFile";
import { useRouter } from "@/i18n/navigation";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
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
import AuthorizationContractContent from "../AuthorizationContract/AuthorizationContractContent";

export default function ScheduledPaymentProcessingModal({
  open,
  errorText,
  progressState,
  processingMessage,
  scheduledPaymentId,
  showPrintContractButton,
  customerName,
  scheduledPaymentType,
  recurringPaymentDisplayName,
  createOnly,
  close,
  onTryAgain,
}: {
  open: boolean;
  errorText?: string;
  progressState: ProgressState;
  processingMessage?: string;
  scheduledPaymentId: number;
  showPrintContractButton: boolean;
  customerName: string;
  scheduledPaymentType: PaymentPlanType;
  recurringPaymentDisplayName: string;
  createOnly: boolean;
  onTryAgain: VoidFunction;
  close: VoidFunction;
}) {
  const [isContractModalOpen, setShowContractModal] = useState(false);
  const { push } = useRouter();
  const params = useParams<TransactionRoute>();
  const file = useFile();
  const setFile = useSetFile();

  const [modalHeader, setModalHeader] = useState(
    "Scheduled Payment Processing"
  );
  const [modalSubHeader, setModalSubHeader] = useState(
    "View the status of your scheduled payment."
  );

  const handlePrintContract = async () => {
    setShowContractModal(true);

    if (!file.isSuccessful || file.fileContent.length === 0) {
      const results = await getPaymentPlanContract(
        params.merchant,
        scheduledPaymentId
      );

      if (results.isSuccessful) {
        setFile({
          isSuccessful: true,
          fileContent: results.fileContent,
          isLoading: false,
        });
      } else {
        setFile({
          isSuccessful: false,
          message:
            results.message ?? "Failed to get contract form. Please try again.",
          isLoading: false,
        });
      }
    }
  };

  useEffect(() => {
    if (equals(progressState, ProgressState.Succeeded)) {
      setModalHeader("Scheduled Payment Created");
      setModalSubHeader(
        `${showPrintContractButton ? "To print the contract for signing, click “Print Authorization”. " : ""}To navigate to the Scheduled Payments search page click "Exit to Search Page". To view the details of this new scheduled payment click “Close”.`
      );
    }
    if (equals(progressState, ProgressState.Failed)) {
      setModalHeader("Scheduled Payment Failed");
      setModalSubHeader(
        'Click "Try Again" to try saving your changes again. To stop editing and go back to the previous page, click "Cancel."'
      );
    }
    if (equals(progressState, ProgressState.InProgress)) {
      setModalHeader("Scheduled Payment Processing");
      setModalSubHeader("View the status of your scheduled payment.");
    }
  }, [progressState]);

  const handleClose = () => {
    if (createOnly) {
      push(`/${params.merchant}/transactions/scheduledpayments`);
    } else {
      push(
        `/${params.merchant}/transactions/scheduledpayments/${scheduledPaymentId}/details`
      );
    }
    close();
  };

  return (
    <>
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
          <PageHeader
            textPrimary={modalHeader}
            textSecondary={modalSubHeader}
          />
        </div>
        {equals(progressState, ProgressState.InProgress) ? (
          <ModalCard
            title="Scheduling payment..."
            subTitle="Please stay on this screen while your changes are being saved."
            icon={
              <VegaLoadingIndicator size="large" label={processingMessage} />
            }
          />
        ) : null}
        {equals(progressState, ProgressState.Succeeded) ? (
          <VegaFlex direction="col" gap="size-20">
            <ModalCard
              title="Successful!"
              subTitle="Your scheduled payments have been setup successfully."
              icon={<SuccessCircleCheck altText="Success Icon" />}
            />
            <VegaFlex
              gap="size-12"
              justifyContent={createOnly ? "end" : "space-between"}
            >
              {createOnly ? null : (
                <VegaButton
                  id="scheduledpayment-create-success-close"
                  label="Close"
                  variant="secondary"
                  onVegaClick={handleClose}
                />
              )}
              <VegaFlex direction="row" justifyContent="end" gap="size-12">
                <VegaButton
                  id="scheduledpayment-create-success-return-to-transaction"
                  label="Exit to Search Page"
                  icon="fa-solid fa-share"
                  variant={showPrintContractButton ? "secondary" : "primary"}
                  onVegaClick={() =>
                    push(`/${params.merchant}/transactions/scheduledpayments`)
                  }
                />
                {showPrintContractButton ? (
                  <VegaButton
                    id="scheduledpayment-create-success-print-contract"
                    label="Print Authorization"
                    icon="fa-solid fa-print"
                    variant="primary"
                    onVegaClick={handlePrintContract}
                  />
                ) : null}
              </VegaFlex>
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
                id="scheduledpayment-create-failed-cancel"
                label="Cancel"
                variant="secondary"
                onVegaClick={close}
              />
              <VegaButton
                id="scheduledpayment-create-failed-tryagain"
                label="Try Again"
                icon="fa-solid fa-rotate-right"
                variant="primary"
                onVegaClick={() => onTryAgain()}
              />
            </VegaFlex>
          </VegaFlex>
        ) : null}
      </VegaModal>
      {isContractModalOpen ? (
        <VegaModal
          open={isContractModalOpen}
          backdrop="static"
          backdropColor="none"
          handleClose={() => {
            setShowContractModal(false);
            return true;
          }}
        >
          <AuthorizationContractContent
            customerName={customerName}
            planType={scheduledPaymentType}
            recurringPlanReplacementName={recurringPaymentDisplayName}
            headerSlot={(children) => <div slot="modal-title">{children}</div>}
            onClose={() => setShowContractModal(false)}
          />
        </VegaModal>
      ) : null}
    </>
  );
}
