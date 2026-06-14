import { sendPrePrintContractEmail } from "@/app/api/EmailServiceActions";
import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";
import ModalCard from "@/components/ModalCard/ModalCard";
import EmailInputForm from "@/components/Payment/Receipt/Email/EmailInputForm";
import { usePaymentPlanTypeToName } from "@/hooks/usePaymentPlanTypeToName";
import { useRouter } from "@/i18n/navigation";
import { EmailAttachment, EmailReceiptForm } from "@/types/EmailService";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import {
  VegaButton,
  VegaFlex,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useState } from "react";

export default function EmailFormModal({
  planType,
  billTypeName,
  fileContent,
  open,
  recurringPaymentDisplayName,
  setOpen,
}: {
  planType: PaymentPlanType;
  billTypeName: string;
  fileContent: string;
  open: boolean;
  recurringPaymentDisplayName: string;
  setOpen: (value: boolean) => void;
}) {
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  const [emails, setEmails] = useState<EmailReceiptForm>();
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [subHeader, setSubHeader] = useState(
    "Decide who to email your form to, and send instantly."
  );
  const [header, setHeader] = useState("Email Form");
  const [error, setError] = useState("Unknown error occured");
  const [showCloseButton, setShowCloseButton] = useState(true);
  const planTypeName = usePaymentPlanTypeToName(
    planType,
    recurringPaymentDisplayName
  );

  const onSubmit = (e: VegaFormCustomEvent<unknown>) => {
    setEmails(e.detail as EmailReceiptForm);
    handleSend(e.detail as EmailReceiptForm);
  };

  const handleSend = async (email: EmailReceiptForm) => {
    const attachment: EmailAttachment = {
      file: fileContent,
      fileName: `${billTypeName}_${planTypeName}_Contract.pdf`,
      type: "application/pdf",
    };

    setProgressState(ProgressState.InProgress);
    setShowCloseButton(false);
    setSubHeader("View the status of sending your form via email.");

    const result = await sendPrePrintContractEmail(
      email.emails,
      planTypeName,
      params.merchant,
      [attachment]
    );

    setShowCloseButton(true);
    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setHeader("Form Emailed");
      setSubHeader(
        "Click “Close” to return to the Form Viewer page, or click “Exit to Management” to navigate to the management dashboard."
      );
    } else {
      setProgressState(ProgressState.Failed);
      setHeader("Email Form Failed");
      setSubHeader(
        'Click "Try Again" to try sending the email again. To change or edit the form information, click "Back." To stop emailing the form and go back to the previous page, click "Cancel."'
      );

      if (result.message) {
        setError(result.message);
      }
    }
  };

  return (
    <VegaModal
      open={open}
      showCloseButton={showCloseButton}
      size={{ L: "40%" }}
      backdrop="static"
      handleClose={() => {
        setOpen(false);
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader textPrimary={header} textSecondary={subHeader} />
      </div>
      {equals(progressState, ProgressState.NotStarted) ? (
        <EmailInputForm
          value={emails?.emails}
          onSubmit={onSubmit}
          footer={
            <VegaFlex gap="size-8" justifyContent="space-between">
              <VegaButton
                variant="secondary"
                label="Cancel"
                onVegaClick={() => setOpen(false)}
              ></VegaButton>
              <VegaButton
                variant="primary"
                id="form-send-email"
                label="Send Email"
                icon="fas fa-envelope"
                type="submit"
              ></VegaButton>
            </VegaFlex>
          }
        />
      ) : null}
      {equals(progressState, ProgressState.InProgress) ? (
        <ModalCard
          title="Emailing Form..."
          subTitle="Please stay on this screen while we're sending the form through email."
          icon={<VegaLoadingIndicator size="large" />}
        />
      ) : null}
      {equals(progressState, ProgressState.Failed) ? (
        <VegaFlex direction="col" gap="size-20">
          <ErrorCard message={error} />
          <VegaFlex
            justifyContent="space-between"
            gap="size-12"
            margin="size-8"
          >
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={() => setOpen(false)}
            />
            <VegaFlex justifyContent="end" gap="size-8">
              <VegaButton
                label="Back"
                variant="secondary"
                onVegaClick={() => setProgressState(ProgressState.NotStarted)}
                icon="fa-solid fa-chevron-left"
              />
              <VegaButton
                label="Try Again"
                variant="primary"
                icon="fa-solid fa-rotate-right"
                onVegaClick={() => handleSend(emails!)}
              />
            </VegaFlex>
          </VegaFlex>
        </VegaFlex>
      ) : null}
      {equals(progressState, ProgressState.Succeeded) ? (
        <VegaFlex direction="col" gap="size-20">
          <ModalCard
            title="Successful!"
            subTitle="Your form has been successfully sent."
            icon={<SuccessCircleCheck altText="Success Icon" />}
          />
          <VegaFlex justifyContent="end" gap="size-12">
            <VegaButton
              id="email-form-success-management"
              label="Exit to Management"
              icon="fa-solid fa-share"
              variant="secondary"
              onVegaClick={() => push(`/${params.merchant}/management/`)}
            />
            <VegaButton
              id="email-form-success-close"
              label="Close"
              variant="primary"
              onVegaClick={() => setOpen(false)}
            />
          </VegaFlex>
        </VegaFlex>
      ) : null}
    </VegaModal>
  );
}
