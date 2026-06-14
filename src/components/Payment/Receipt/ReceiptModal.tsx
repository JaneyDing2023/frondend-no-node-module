"use client";

import { getReceipt } from "@/app/api/TransactionActions";
import PageHeader from "@/components/Common/PageHeader";
import PageCard from "@/components/Page/PageCard";
import { ReceiptContext } from "@/contexts/ReceiptContext";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { ICustomer } from "@/types/ICustomer";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { equals } from "ramda";
import { useCallback, useContext, useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import styles from "./ReceiptModal.module.scss";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function ReceiptModal({
  merchantName,
  open,
  transactionId,
  setReceiptOpen,
}: {
  merchantName: string;
  open: boolean;
  transactionId?: number;
  setReceiptOpen: VoidFunction;
}) {
  const router = useRouter();
  const [buttonsAreDisabled, setButtonsAreDisabled] = useState(true);
  const [, setBillData] = useBillTransactionData();
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    null
  );
  const [, setCustomerAccountData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerAccountData
  );
  const { receipt, setReceipt } = useContext(ReceiptContext);

  const getReceiptResponse = useCallback(
    async (merchant: string, id: number) => {
      const response = await getReceipt(merchant, id);
      setReceipt(response);
    },
    [setReceipt]
  );

  useEffect(() => {
    if (merchantName && transactionId) {
      getReceiptResponse(merchantName, transactionId);
    }
  }, [
    getReceiptResponse,
    setBillData,
    setCustomerData,
    merchantName,
    transactionId,
    setCustomerAccountData,
  ]);

  const notify = (title: string, message: string) => {
    VegaNotify.closeAll();
    VegaNotify.open({
      title,
      duration: 0,
      message,
      type: "error",
    });
  };

  useEffect(() => {
    if (receipt && !receipt.isSuccessful) {
      notify(
        "Error processing Receipt",
        receipt.message || "Unknown error occurred"
      );
    }
  }, [receipt]);

  const handleOnError = (error: Error) => {
    notify(
      "Error processing Receipt",
      error.message || "Unknown error occurred"
    );
  };

  const handleModalClose = () => {
    setBillData([]);
    setCustomerData(null);
    setCustomerAccountData(null);
    router.push(`/${merchantName}/transactions`);
  };

  const handleLoadSuccess = () => {
    setButtonsAreDisabled(false);
  };

  const handleFileDownload = () => {
    const downloadLink = document.createElement("a");
    downloadLink.href = `data:application/pdf;base64,${receipt?.pdfContents}`;
    downloadLink.download = `Payment_Receipt_${transactionId}.pdf`;
    downloadLink.click();
  };

  const handlePrint = async () => {
    const printJs = (await import("print-js")).default;
    printJs({
      printable: receipt?.pdfContents,
      type: "pdf",
      base64: true,
    });
  };

  const handleEmailReceipt = () => {
    setReceiptOpen();
  };

  const handleDropDownButtonClicked = (key: string) => {
    if (equals("downloadPdf", key)) {
      handleFileDownload();
    } else if (equals("email", key)) {
      handleEmailReceipt();
    } else if (equals("print", key)) {
      handlePrint();
    }
  };

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        handleModalClose();
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Payment Receipt"
          textSecondary="You may view your receipt in a PDF reader or print it out on a printer."
        />
      </div>
      <PageCard variant="border" header="Receipt">
        <VegaFlex gap="size-16" direction="col">
          {receipt?.pdfContents ? (
            <VegaBox
              backgroundColor="bg-action-quaternary"
              corners="rounded-12"
              padding="size-12"
            >
              <VegaForm id="receipt-form" className={styles.container}>
                <Document
                  file={`data:application/pdf;base64,${receipt?.pdfContents}`}
                  error="Failed to load the receipt"
                  loading="Loading receipt..."
                  noData="Unable to load the receipt"
                  onLoadError={handleOnError}
                  onLoadSuccess={handleLoadSuccess}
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
            <VegaFlex gap="size-16" direction="col" alignItems="center">
              <VegaFont>Loading Receipt</VegaFont>
              <VegaLoadingIndicator />
            </VegaFlex>
          )}
          <VegaFlex gap="size-8" direction="row" justifyContent="end">
            <VegaButton
              variant="secondary"
              label="Done"
              onVegaClick={handleModalClose}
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
      </PageCard>
    </VegaModal>
  );
}
