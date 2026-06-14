"use client";

import PageHeader from "@/components/Common/PageHeader";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import EmailFormModal from "@/components/Management/Forms/EmailFormModal";
import { useFile } from "@/hooks/useFile";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import { equals } from "ramda";
import { ReactNode, useMemo, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const notify = (title: string, message: string) => {
  VegaNotify.closeAll();
  VegaNotify.open({
    title,
    duration: 0,
    message,
    type: "error",
  });
};

export default function AuthorizationContractContent({
  customerName,
  planType,
  recurringPlanReplacementName,
  headerSlot,
  onClose,
}: {
  customerName: string;
  planType: PaymentPlanType;
  recurringPlanReplacementName: string;
  headerSlot: (children: ReactNode) => ReactNode;
  onClose: VoidFunction;
}) {
  const [buttonsAreDisabled, setButtonsAreDisabled] = useState(true);
  const [isEmailModalOpen, setEmailModalOpen] = useState(false);
  const file = useFile();
  const formName = useMemo(
    () =>
      `${
        planType === PaymentPlanType.PaymentPlan
          ? "Payment Plan"
          : (recurringPlanReplacementName ?? "Recurring Payment")
      } Authorization Form`,
    [planType, recurringPlanReplacementName]
  );

  const handleFileDownload = () => {
    const downloadLink = document.createElement("a");
    downloadLink.href = `data:application/pdf;base64,${file?.isSuccessful ? file.fileContent : ""}`;
    downloadLink.download = `${formName}_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.pdf`;
    downloadLink.click();
  };

  const handlePrint = async () => {
    const printJs = (await import("print-js")).default;
    printJs({
      printable: file?.isSuccessful ? file.fileContent : "",
      type: "pdf",
      base64: true,
    });
  };

  const handleDropDownButtonClicked = (key: string) => {
    if (equals("downloadPdf", key)) {
      handleFileDownload();
    } else if (equals("email", key)) {
      setEmailModalOpen(true);
    } else if (equals("print", key)) {
      handlePrint();
    }
  };

  return (
    <>
      {headerSlot(
        <PageHeader
          textPrimary={formName}
          textSecondary={`Use the controls below to download, print, or email this authorization form. Click "Close" to return to the success modal.`}
        />
      )}
      <VegaFlex gap="size-16" direction="col">
        <VegaCard variant="border" padding="size-16">
          {file.isLoading ? (
            <VegaFlex gap="size-16" direction="col" alignItems="center">
              <VegaFont>{`Loading ${formName}`}</VegaFont>
              <VegaLoadingIndicator />
            </VegaFlex>
          ) : file?.isSuccessful && file?.fileContent ? (
            <VegaBox
              backgroundColor="bg-action-quaternary"
              corners="rounded-12"
              padding="size-12"
              height="calc(100vh - 400px)"
              style={{ overflow: "scroll" }}
            >
              <VegaForm id="receipt-form">
                <Document
                  file={`data:application/pdf;base64,${file.fileContent}`}
                  error={`Failed to load the ${formName}`}
                  loading={`Loading ${formName}...`}
                  noData={`Unable to load the ${formName}`}
                  onLoadError={(error: Error) =>
                    notify(
                      "Error processing file",
                      error.message || "Unknown error occurred"
                    )
                  }
                  onLoadSuccess={() => setButtonsAreDisabled(false)}
                >
                  <Page
                    width={300}
                    height={80}
                    scale={3}
                    pageNumber={1}
                    renderAnnotationLayer={false}
                    renderTextLayer={false}
                  />
                </Document>
              </VegaForm>
            </VegaBox>
          ) : (
            <ErrorCard
              message={`Unable to load the ${formName}. Please try again later.`}
            />
          )}
        </VegaCard>
        <VegaFlex gap="size-8" direction="row" justifyContent="end">
          <VegaButton
            variant="secondary"
            label="Close"
            onVegaClick={onClose}
            type="button"
          ></VegaButton>
          <VegaButtonGroup
            id="receiptActions"
            onVegaClick={(e) => handleDropDownButtonClicked(e.detail)}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="downloadPdf"
              label="Download PDF"
              icon="fa-solid fa-arrow-up-right-from-square"
            />
            <VegaButtonGroupItem
              itemKey="otherActions"
              icon="fa-solid fa-chevron-down"
              dropdownProps={{
                trigger: "click",
              }}
              dropdownSource={[
                {
                  key: "email",
                  label: "Email",
                  prefixIcon: "fa-solid fa-envelope",
                  disabled: buttonsAreDisabled,
                },
                {
                  key: "print",
                  label: "Print",
                  prefixIcon: "fa-solid fa-print",
                  disabled: buttonsAreDisabled,
                },
              ]}
            />
          </VegaButtonGroup>
        </VegaFlex>
      </VegaFlex>
      {isEmailModalOpen ? (
        <EmailFormModal
          setOpen={setEmailModalOpen}
          open={isEmailModalOpen}
          planType={planType}
          billTypeName={customerName}
          fileContent={file?.isSuccessful ? file?.fileContent : ""}
          recurringPaymentDisplayName={recurringPlanReplacementName}
        />
      ) : null}
    </>
  );
}
