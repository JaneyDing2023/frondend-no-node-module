"use client";

import { authClient } from "@/app/[locale]/auth/client";
import { uploadBillFile } from "@/app/api/FileUploadActions";
import PageHeader from "@/components/Common/PageHeader";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { VegaFileUploaderFile } from "@globalpayments/vega";
import { VegaForm, VegaModal } from "@globalpayments/vega-react";
import { always, cond, equals, is, T } from "ramda";
import { useEffect, useRef, useState } from "react";
import BillUploadError from "./BillUploadError";
import BillUploadProgress from "./BillUploadProgress";
import BillUploadSelection from "./BillUploadSelection";
import BillUploadSuccess from "./BillUploadSuccess";

export default function BillUploadModal({
  merchantName,
}: {
  merchantName: string;
}) {
  const [open, setOpen] = useState(true);
  const [header, setHeader] = useState("");
  const [subHeader, setSubHeader] = useState("");
  const [selectedFile, setSelectedFile] = useState<VegaFileUploaderFile>();
  const [progress, setProgress] = useState(0);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [error, setError] = useState<string | null>();
  const formRef = useRef<HTMLVegaFormElement>(null);
  const abortController = useRef(new AbortController());
  const { back } = useRouter();

  useEffect(() => {
    setHeader(
      cond([
        [equals(ProgressState.Succeeded), always("Bills Uploaded")],
        [equals(ProgressState.Failed), always("Upload Bills Failed")],
        [T, always("Upload Bills")],
      ])(progressState)
    );

    setSubHeader(
      cond([
        [
          equals(ProgressState.NotStarted),
          always("Populate the bill management system."),
        ],
        [
          equals(ProgressState.InProgress),
          always("View the status of uploading your bill file."),
        ],
        [
          equals(ProgressState.Succeeded),
          always('Click "Close" to return to the Management dashboard.'),
        ],
        [
          equals(ProgressState.Failed),
          always(
            'Click "Try Again" to try uploading your file again, or to upload a different file, click "Back". To stop uploading and go back to the previous page, click "Cancel".'
          ),
        ],
      ])(progressState)
    );
  }, [progressState]);

  const handleSubmit = async () => {
    const token = await authClient.getAccessToken({
      providerId: "azure-ad-b2c",
    });

    if (selectedFile) {
      setProgressState(ProgressState.InProgress);
      let file: File | null = null;

      if (is(String, selectedFile.url)) {
        const blobResponse = await fetch(selectedFile.url);
        const blob = await blobResponse.blob();
        file = new File([blob], selectedFile.name);
      } else {
        file = selectedFile.url;
      }

      if (file) {
        const formData = new FormData();

        formData.append("file", file, selectedFile.name);
        const result = await uploadBillFile(
          merchantName,
          formData,
          setProgress,
          abortController.current.signal,
          token.data?.accessToken ?? ""
        );

        if (result.isSuccessful) {
          setProgressState(ProgressState.Succeeded);
        } else {
          setProgressState(ProgressState.Failed);
          setError(result.message);
        }
      }
    }
  };

  return (
    <VegaForm
      data-vega-form="uploadForm"
      ref={formRef}
      onVegaFormSubmit={() => handleSubmit()}
    >
      <VegaModal
        open={open}
        backdrop="static"
        handleClose={() => {
          setOpen(false);
          back();
          return true;
        }}
      >
        <div slot="modal-title">
          <PageHeader textPrimary={header} textSecondary={subHeader} />
        </div>
        {equals(ProgressState.NotStarted, progressState) ? (
          <BillUploadSelection
            file={selectedFile}
            setFile={setSelectedFile}
            onCancel={() => {
              setOpen(false);
              back();
            }}
          />
        ) : null}
        {equals(ProgressState.InProgress, progressState) ? (
          <BillUploadProgress
            progress={progress}
            onCancel={() => {
              if (progress < 1) {
                abortController.current.abort();
              }
            }}
          />
        ) : null}
        {equals(ProgressState.Failed, progressState) ? (
          <BillUploadError
            message={error ?? ""}
            onBack={() => setProgressState(ProgressState.NotStarted)}
            onCancel={() => {
              setOpen(false);
              back();
            }}
            onTryAgain={async () => {
              setProgress(0);
              abortController.current = new AbortController();
              handleSubmit();
            }}
          />
        ) : null}
        {equals(ProgressState.Succeeded, progressState) ? (
          <BillUploadSuccess
            onDone={() => {
              setOpen(false);
              back();
            }}
          />
        ) : null}
      </VegaModal>
    </VegaForm>
  );
}
