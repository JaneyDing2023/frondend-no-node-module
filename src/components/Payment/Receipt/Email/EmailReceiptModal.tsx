"use client";

import { sendReceiptEmail } from "@/app/api/EmailServiceActions";
import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import { ReceiptContext } from "@/contexts/ReceiptContext";
import { EmailAttachment, EmailReceiptForm } from "@/types/EmailService";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { VegaFormCustomEvent } from "@globalpayments/vega/dist/types/components";
import { useParams } from "next/navigation";
import { equals, not } from "ramda";
import { ReactNode, useContext, useState } from "react";
import EmailInputForm from "./EmailInputForm";

export default function EmailReceiptModal({
  open,
  type,
  reversal = false,
  onCancel,
  transactionId,
  successFooter,
  successSubHeader,
}: {
  open: boolean;
  type: "Payment" | "Transaction";
  reversal?: boolean;
  onCancel: () => boolean;
  transactionId: number;
  successFooter: ReactNode;
  successSubHeader: string;
}) {
  const params = useParams<MerchantRoute>();
  const { receipt } = useContext(ReceiptContext);

  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [headerText, setHeaderText] = useState(`Email ${type} Receipt`);
  const [subHeaderText, setSubHeaderText] = useState(
    "Decide who to email your receipt to, and send instantly."
  );
  const [errorMessage, setErrorMessage] = useState(
    "Unknown error occured while emailing receipt."
  );
  const [emailList, setEmailList] = useState<EmailReceiptForm>();

  const onSubmit = (e: VegaFormCustomEvent<unknown>) => {
    const emails = e.detail as EmailReceiptForm;
    setEmailList(emails);
    handleSendEmail(emails.emails);
  };

  const handleSendEmail = async (emails: string) => {
    setProgressState(ProgressState.InProgress);
    setHeaderText("Email Status");
    setSubHeaderText("View the status of your email.");

    const attachment: EmailAttachment = {
      file: receipt!.pdfContents?.replaceAll('"', ""),
      fileName: reversal
        ? `Reversal_Receipt_${transactionId}`
        : `Transaction_Receipt_${transactionId}`,
      type: "application/pdf",
    };

    const emailBody = reversal
      ? "Attached is the transaction reversal receipt for your reference."
      : "Attached is the payment completion receipt for your reference.";

    const result = await sendReceiptEmail(
      emails,
      [attachment],
      params.merchant,
      transactionId,
      emailBody
    );

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setHeaderText("Receipt Emailed");
      setSubHeaderText(successSubHeader);
    } else {
      if (result.message) {
        setErrorMessage(result.message);
      }
      setHeaderText("Receipt Email Failed");
      setSubHeaderText(
        `Click "Try Again" to try emailing your receipt again. To stop emailing and go back to the previous page, click "Cancel."`
      );
      setProgressState(ProgressState.Failed);
    }
  };

  return (
    <VegaModal
      open={open}
      size={{ L: "40%" }}
      backdrop="static"
      onVegaClose={onCancel}
      showCloseButton={not(equals(progressState, ProgressState.InProgress))}
    >
      <div slot="modal-title">
        <PageHeader textPrimary={headerText} textSecondary={subHeaderText} />
      </div>
      {equals(progressState, ProgressState.NotStarted) ? (
        <EmailInputForm
          onSubmit={onSubmit}
          footer={
            <VegaFlex gap="size-8" direction="row" justifyContent="end">
              <VegaButton
                variant="secondary"
                label="Cancel"
                onVegaClick={onCancel}
              ></VegaButton>
              <VegaButton
                variant="primary"
                label="Send Email"
                icon="fas fa-envelope"
                type="submit"
              ></VegaButton>
            </VegaFlex>
          }
        />
      ) : null}
      {equals(progressState, ProgressState.InProgress) ? (
        <>
          <ModalCard
            title="Sending email..."
            subTitle="Please remain on this screen while your email is sent."
            icon={<VegaLoadingIndicator size="large" />}
          />
        </>
      ) : null}
      {equals(progressState, ProgressState.Succeeded) ? (
        <>
          <ModalCard
            title="Successful!"
            subTitle="Your payment receipt email has been successfully sent."
            icon={
              <SuccessCircleCheck altText="Payment receipt email sent successfully" />
            }
          />
          <div slot="modal-footer">{successFooter}</div>
        </>
      ) : null}
      {equals(progressState, ProgressState.Failed) ? (
        <>
          <ModalCard
            title="Oops! We ran into a snag."
            subTitle={errorMessage}
            icon={<FailedCircleX altText="Payment receipt email failed" />}
          />
          <div slot="modal-footer">
            <VegaFlex justifyContent="end" gap="size-8">
              <VegaButton
                variant="secondary"
                label="Cancel"
                onVegaClick={onCancel}
              ></VegaButton>
              <VegaButton
                label="Try Again"
                icon="fa-solid fa-rotate-right"
                onVegaClick={() => handleSendEmail(emailList?.emails ?? "")}
              ></VegaButton>
            </VegaFlex>
          </div>
        </>
      ) : null}
    </VegaModal>
  );
}
