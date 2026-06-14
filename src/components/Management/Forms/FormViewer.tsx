"use client";

import { getPrePrintContractForm } from "@/app/api/FormActions";
import FailedCircleX from "@/components/images/FailedCircleX";
import { usePaymentPlanTypeToName } from "@/hooks/usePaymentPlanTypeToName";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaBox,
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaLoadingIndicator,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { replace } from "ramda";
import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import EmailFormModal from "./EmailFormModal";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function FormViewer({
  billTypeName,
  planType,
  recurringPaymentDisplayName,
  onClose,
  header,
}: {
  billTypeName: string;
  planType: PaymentPlanType;
  recurringPaymentDisplayName: string;
  onClose: VoidFunction;
  header?: React.ReactNode;
}) {
  const params = useParams<MerchantRoute>();
  const [pdfContent, setPdfContent] = useState("");
  const [isError, setIsError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const planTypeName = usePaymentPlanTypeToName(
    planType,
    recurringPaymentDisplayName
  );

  useEffect(() => {
    const fetchForm = async () => {
      const result = await getPrePrintContractForm(
        params.merchant,
        billTypeName,
        planType
      );

      if (result.isSuccessful) {
        setPdfContent(result.fileContent);
      } else {
        setIsError(true);
      }
    };

    fetchForm();
  }, [params.merchant, billTypeName, planType]);

  const handleFileDownload = () => {
    const downloadLink = document.createElement("a");
    downloadLink.href = `data:application/pdf;base64,${pdfContent}`;
    downloadLink.download = `${billTypeName}_${replace(" ", "", planTypeName)}_Contract.pdf`;
    downloadLink.click();
  };

  const handlePrint = async () => {
    const printJs = (await import("print-js")).default;
    printJs({ printable: pdfContent, type: "pdf", base64: true });
  };

  const handleActionButtonClicked = (key: string) => {
    switch (key) {
      case "download":
        handleFileDownload();
        break;
      case "print":
        handlePrint();
        break;
      case "email":
        setModalOpen(true);
        break;
    }
  };

  return (
    <>
      <VegaFlex gap="size-16" direction="col">
        <VegaCard variant="border" padding="size-24">
          {header}
          <VegaFlex justifyContent="center">
            {pdfContent ? (
              <VegaBox
                backgroundColor="bg-action-quaternary"
                corners="rounded-12"
                padding="size-12"
              >
                <Document
                  file={`data:application/pdf;base64,${pdfContent}`}
                  error="Failed to load the form"
                  loading="Loading form..."
                  noData="Unable to load the form"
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
              </VegaBox>
            ) : (
              <>
                {isError ? (
                  <VegaFlex alignItems="center" direction="col">
                    <VegaBox
                      padding={{
                        left: "size-24",
                        right: "size-24",
                        top: "size-48",
                        bottom: "size-48",
                      }}
                    >
                      <VegaFlex
                        gap="size-16"
                        direction="col"
                        alignItems="center"
                      >
                        <VegaFont variant="font-h2" textAlign="center">
                          Oops! We ran into a snag!
                        </VegaFont>
                        <VegaFont
                          variant="font-p2-short"
                          color="text-secondary"
                          textAlign="center"
                        >
                          An error occured while trying to load the form, please
                          try again.
                        </VegaFont>
                        <FailedCircleX altText="Failed Icon" />
                      </VegaFlex>
                    </VegaBox>
                  </VegaFlex>
                ) : (
                  <VegaLoadingIndicator size="large" label="Loading PDF..." />
                )}
              </>
            )}
          </VegaFlex>
        </VegaCard>
        <VegaFlex gap="size-8" direction="row" justifyContent="end">
          <VegaButton
            variant="secondary"
            label="Back"
            icon="fa-solid fa-chevron-left"
            type="button"
            onVegaClick={onClose}
          />
          <VegaButtonGroup
            id="formActions"
            onVegaClick={(e) => {
              handleActionButtonClicked(e.detail);
            }}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="download"
              label="Download PDF"
              icon="far fa-share"
            />
            <VegaButtonGroupItem
              itemKey="otherActions"
              id="otherAction"
              icon="fa-solid fa-chevron-down"
              dropdownProps={{ trigger: "click" }}
              dropdownSource={[
                {
                  key: "email",
                  label: "Email",
                  prefixIcon: "fa-solid fa-envelope",
                },
                {
                  key: "print",
                  label: "Print",
                  prefixIcon: "fa-solid fa-print",
                },
              ]}
            />
          </VegaButtonGroup>
        </VegaFlex>
      </VegaFlex>
      {modalOpen ? (
        <EmailFormModal
          setOpen={setModalOpen}
          open={modalOpen}
          planType={planType}
          billTypeName={billTypeName}
          fileContent={pdfContent}
          recurringPaymentDisplayName={recurringPaymentDisplayName}
        />
      ) : null}
    </>
  );
}
