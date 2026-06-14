"use client";

import {
  FormFieldStatusMeta,
  VegaFileUploaderFile,
  VegaFileUploaderFiles,
} from "@globalpayments/vega";
import {
  VegaButton,
  VegaCard,
  VegaFileUploader,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { any, endsWith, isEmpty, map, prop } from "ramda";

const acceptedFileTypes = [".txt", ".csv", ".xml"];

export default function BillUploadSelection({
  file,
  setFile,
  onCancel,
}: {
  file?: VegaFileUploaderFile;
  setFile: (file?: VegaFileUploaderFile) => void;
  onCancel: VoidFunction;
}) {
  const shouldMatchExpectedTypes = {
    canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
      return !status.disabled && status.visible;
    },

    shouldShowError(status: FormFieldStatusMeta): boolean {
      return !status.disabled && (status.touched || status.modified);
    },

    evaluate: (input: VegaFileUploaderFiles) => {
      const fileTypeChecker = (file: string) =>
        any((type) => endsWith(type, file), acceptedFileTypes);
      const isValid =
        isEmpty(input) || any(fileTypeChecker, map(prop("name"), input));

      return {
        isValid,
        message: isValid ? "" : "Selected file must match the accepted types.",
      };
    },
  };

  return (
    <>
      <VegaCard variant="border" padding="size-24">
        <VegaFlex direction="col" gap="size-20">
          <VegaFlex gap="size-4" direction="col">
            <VegaFont variant="font-h5">Select Bill File</VegaFont>
            <VegaFlex gap="size-4" alignItems="center">
              <VegaIcon
                color="text-danger-link"
                icon="fa-regular fa-hexagon-exclamation"
              />
              <VegaFont variant="font-p2-short" color="text-danger-link">
                Warning!
              </VegaFont>
              <VegaFont variant="font-p2-short" color="text-secondary">
                Selecting &apos;Upload File&apos; will replace all existing
                bills.
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
          <VegaFileUploader
            id="billFile"
            data-vega-form="billFile"
            accept=".txt,.csv,.xml"
            hint="*.txt, *.csv, or *.xml files only"
            maxCount={1}
            value={file ? [file] : []}
            onVegaSelectedFileChange={(e) => {
              setFile(e.detail[0]);
            }}
            onVegaRemove={() => {
              setFile(undefined);
            }}
            validationRules={[shouldMatchExpectedTypes]}
          />
        </VegaFlex>
      </VegaCard>
      <div slot="modal-footer">
        <VegaFlex gap="size-8" justifyContent="end">
          <VegaButton
            label="Cancel"
            variant="secondary"
            onVegaClick={onCancel}
          />
          <VegaButton label="Upload File" variant="primary" type="submit" />
        </VegaFlex>
      </div>
    </>
  );
}
