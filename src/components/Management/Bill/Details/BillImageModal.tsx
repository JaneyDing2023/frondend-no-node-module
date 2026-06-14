"use client";

import { getBillImage } from "@/app/api/BillActions";
import PageHeader from "@/components/Common/PageHeader";
import ImageIcon from "@/components/images/ImageIcon";
import styles from "@/components/Payment/Receipt/ReceiptModal.module.scss";
import { IBillImage } from "@/types/IBillImage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaBox,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaLoadingIndicator,
  VegaModal,
} from "@globalpayments/vega-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function BillImageModal({
  open,
  setOpen,
  billId,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  billId: number | undefined;
}) {
  const params = useParams<MerchantRoute>();

  const [billImage, setBillImage] = useState<IBillImage>();
  const [billImageLoading, setBillImageLoading] = useState(true);
  const [numPages, setNumPages] = useState(0);

  useEffect(() => {
    async function fetchBillImage() {
      if (billId) {
        const result = await getBillImage(params.merchant, billId);
        if (result.isSuccessful) {
          setBillImage(result.billImage);
        }
      }
      setBillImageLoading(false);
    }

    fetchBillImage();
  }, [setBillImage, billId]);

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
        <PageHeader textPrimary="View Bill Image" textSecondary={""} />
      </div>
      <VegaFlex gap="size-16" direction="col">
        {!billImageLoading ? (
          <>
            {billImage ? (
              <VegaBox
                backgroundColor="bg-action-quaternary"
                corners="rounded-12"
                padding="size-12"
              >
                {equals(billImage?.detectedMimeType, "application/pdf") ? (
                  <>
                    <VegaForm id="user-guide-form" className={styles.container}>
                      <Document
                        file={`data:${billImage?.detectedMimeType};base64,${billImage?.file}`}
                        error="Failed to load the bill image"
                        loading="Loading bill image..."
                        noData="Unable to load the bill image"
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
                  </>
                ) : null}
                {equals(billImage?.detectedMimeType, "image/x-png") ||
                equals(billImage?.detectedMimeType, "image/pjpeg") ? (
                  <>
                    <Image
                      role="img"
                      layout="responsive"
                      style={{
                        objectFit: "contain",
                      }}
                      width={50} // Not affecting anything
                      height={25} // Not affecting anything
                      src={`data:${billImage?.detectedMimeType};base64,${billImage?.file}`}
                      alt="bill image"
                    />
                  </>
                ) : null}
              </VegaBox>
            ) : (
              <VegaCard
                variant="border"
                padding={{
                  left: "size-24",
                  right: "size-24",
                  top: "0",
                  bottom: "size-24",
                }}
              >
                <VegaFlex alignItems="center" direction="col">
                  <VegaBox
                    padding={{
                      left: "size-24",
                      right: "size-24",
                      top: "size-48",
                      bottom: "size-48",
                    }}
                  >
                    <VegaFlex gap="size-16" direction="col" alignItems="center">
                      <ImageIcon />
                      <VegaFont
                        variant="font-field-label-lg-em"
                        textAlign="center"
                      >
                        No bill image uploaded.
                      </VegaFont>
                    </VegaFlex>
                  </VegaBox>
                </VegaFlex>
              </VegaCard>
            )}
          </>
        ) : (
          <VegaFlex gap="size-16" direction="col" alignItems="center">
            <VegaFont>Loading Bill Image</VegaFont>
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
