"use client";

import { getUserGuide } from "@/app/api/UserGuideActions";
import {
  VegaBox,
  VegaButton,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import styles from "@/components/Payment/Receipt/ReceiptModal.module.scss";
import { VegaNotify } from "@globalpayments/vega";
import PageHeader from "../Common/PageHeader";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function UserGuideModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const [userGuide, setUserGuide] = useState("");
  const [userGuideLoading, setUserGuideLoading] = useState(true);
  const [numPages, setNumPages] = useState(0);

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
    async function fetchUserGuide() {
      const result = await getUserGuide();

      if (result.isSuccessful) {
        setUserGuide(result.userGuide ?? "");
      } else {
        notify(
          "Error loading user guide",
          result.message ?? "Unknown error occured."
        );
      }
      setUserGuideLoading(false);
    }

    fetchUserGuide();
  }, [setUserGuide]);

  return (
    <VegaModal
      open={open}
      backdrop="static"
      handleClose={() => {
        setOpen(false);
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader textPrimary="User Guide" textSecondary={""} />
      </div>
      <VegaFlex gap="size-16" direction="col">
        {!userGuideLoading ? (
          <VegaBox
            backgroundColor="bg-action-quaternary"
            corners="rounded-12"
            padding="size-12"
          >
            <VegaForm id="user-guide-form" className={styles.container}>
              <Document
                file={`data:application/pdf;base64,${userGuide}`}
                error="Failed to load the user guide"
                loading="Loading user guide..."
                noData="Unable to load the user guide"
                onLoadSuccess={(e) => setNumPages(e.numPages)}
              >
                <VegaFlex direction="col" gap="size-12">
                  {Array.from(new Array(numPages), (_el, index) => (
                    <Page
                      key={`page_${index + 1}`}
                      pageNumber={index + 1}
                      scale={1.5}
                      renderAnnotationLayer={false}
                      renderTextLayer={false}
                    />
                  ))}
                </VegaFlex>
              </Document>
            </VegaForm>
          </VegaBox>
        ) : (
          <VegaFlex gap="size-16" direction="col" alignItems="center">
            <VegaFont>Loading User Guide</VegaFont>
            <VegaLoadingIndicator />
          </VegaFlex>
        )}
        <VegaFlex direction="row" justifyContent="end">
          <VegaButton
            label="Close"
            onVegaClick={() => {
              setOpen(false);
            }}
          />
        </VegaFlex>
      </VegaFlex>
    </VegaModal>
  );
}
