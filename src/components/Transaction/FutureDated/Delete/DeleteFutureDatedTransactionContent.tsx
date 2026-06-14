"use client";

import { deleteFutureDatedTransaction } from "@/app/api/FutureDatedPaymentActions";
import PageHeader from "@/components/Common/PageHeader";
import DeleteCircleTrash from "@/components/images/DeleteCircleTrash";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { ReactNode, useCallback, useState } from "react";

export default function DeleteFutureDatedTransactionContent({
  headerSlotRender,
  onCancel,
  setShowCloseButton,
  progressState,
  setProgressState,
}: {
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onCancel: VoidFunction;
  setShowCloseButton?: React.Dispatch<React.SetStateAction<boolean>>;
  progressState: ProgressState;
  setProgressState: React.Dispatch<React.SetStateAction<ProgressState>>;
}) {
  const params = useParams<TransactionRoute>();
  const { push } = useRouter();
  const [header, setHeader] = useState("Delete Payment");
  const [subHeader, setSubHeader] = useState(
    "Delete this pending payment, or cancel at any time. If deleted, your payment method will not be charged."
  );

  const deleteFutureDatedPayment = useCallback(async () => {
    setSubHeader("View the status of deleting your payment.");
    setProgressState(ProgressState.InProgress);

    if (setShowCloseButton) setShowCloseButton(false);
    const result = await deleteFutureDatedTransaction(
      params.id,
      params.merchant
    );

    if (!result.isSuccessful) {
      setProgressState(ProgressState.Failed);
      setHeader("Payment Delete Failed");
      setSubHeader(
        `Click "Try Again" to try deleting your payment again. To stop and go back to the previous page, click "Cancel"`
      );
    } else {
      setProgressState(ProgressState.Succeeded);
      setHeader("Payment Deleted");
      setSubHeader(
        `Click "Close" to return to the Future Dated Transactions page, or click "Exit to Transactions" to navigate to the Transactions Dashboard.`
      );
    }
    if (setShowCloseButton) setShowCloseButton(true);
  }, [params.id, params.merchant, setProgressState, setShowCloseButton]);

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader textPrimary={header} textSecondary={subHeader} />
          )
        : null}
      {equals(progressState, ProgressState.NotStarted) ? (
        <VegaFlex direction="col" gap="size-16">
          <ModalCard
            title="Are you sure you want to delete this payment?"
            subTitle="This action cannot be undone."
            icon={<DeleteCircleTrash altText="Trash Icon" />}
          />
          <VegaFlex justifyContent="end" gap="size-8" direction="row">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={onCancel}
            />
            <VegaButton
              label="Delete Payment"
              danger={true}
              onVegaClick={deleteFutureDatedPayment}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {equals(progressState, ProgressState.InProgress) ? (
        <VegaFlex direction="col" gap="size-16">
          <ModalCard
            title="Deleting Payment..."
            subTitle="Please stay on this screen while your changes are being saved."
            icon={<VegaLoadingIndicator size="large" />}
          />
        </VegaFlex>
      ) : null}
      {equals(progressState, ProgressState.Succeeded) ? (
        <VegaFlex direction="col" gap="size-16">
          <ModalCard
            title="Success!"
            subTitle={`Your payment has been deleted, and you will not be charged. To set up another payment, visit the "Billing" section of VT+.`}
            icon={<SuccessCircleCheck altText="Success Icon" />}
          />
          <VegaFlex justifyContent="end" gap="size-8" direction="row">
            <VegaButton
              label="Exit to Transactions"
              icon="fa-solid fa-share"
              variant="secondary"
              onVegaClick={() => push(`/${params.merchant}/transactions`)}
            />
            <VegaButton label="Close" onVegaClick={onCancel} />
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {equals(progressState, ProgressState.Failed) ? (
        <VegaFlex direction="col" gap="size-16">
          <ModalCard
            title="Oops! We ran into a snag!"
            subTitle="There was an issue while attempting to delete the future dated payment."
            icon={<FailedCircleX altText="Failed Icon" />}
          />
          <VegaFlex justifyContent="end" gap="size-8" direction="row">
            <VegaButton
              label="Cancel"
              icon="fa-solid fa-share"
              variant="secondary"
              onVegaClick={onCancel}
            />
            <VegaButton
              label="Try Again"
              icon="fa-solid fa-rotate-right"
              onVegaClick={deleteFutureDatedPayment}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
    </>
  );
}
