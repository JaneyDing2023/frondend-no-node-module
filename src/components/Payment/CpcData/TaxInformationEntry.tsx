"use client";
import {
  ObjectMutateActions,
  ObjectReducerDispatch,
} from "@/hooks/useObjectReducer";
import {
  VegaButtonLink,
  VegaFlex,
  VegaFont,
  VegaInput,
  VegaPopover,
  VegaRadio,
  VegaRadioGroup,
} from "@globalpayments/vega-react";
import { equals } from "ramda";
import { ICpcData } from "../../../types/IUpdateCpcDataRequest";

export default function TaxInformationEntry<T extends ICpcData>({
  cpcRequest,
  setCpcRequest,
}: {
  cpcRequest: T;
  setCpcRequest: ObjectReducerDispatch<T>;
}) {
  return (
    <VegaFlex direction="col" gap="size-16">
      <VegaFlex direction="row" gap="size-8">
        <VegaFont variant="font-h5">Tax Information</VegaFont>
        <VegaPopover placement="right" trigger="hover">
          <VegaButtonLink
            icon="fa-regular fa-circle-question"
            size="large"
            slot="popover-content"
          />
          <VegaFlex gap="size-4" direction="col" slot="popover">
            <VegaFont color="text-primary" variant="font-field-label-sm-em">
              How do I find my tax information?
            </VegaFont>
            <VegaFont color="text-primary" variant="font-field-label-sm">
              Tax-exempt information will be determined by your accounting or
              finance department and provided by your employer.
            </VegaFont>
          </VegaFlex>
        </VegaPopover>
      </VegaFlex>
      <VegaRadioGroup
        vegaFlexProp={{
          gap: "size-8",
          direction: "row",
        }}
        data-vega-form="isTaxExempt"
        value={cpcRequest.isTaxExempt || ""}
        onVegaChange={(e) => {
          setCpcRequest({
            type: "change",
            prop: "isTaxExempt",
            value: e.detail,
          } as ObjectMutateActions<T>);
        }}
      >
        <VegaRadio value="SALESTAX">Taxable</VegaRadio>
        <VegaRadio value="TAXEXEMPT">Tax Exempt</VegaRadio>
        <VegaRadio value="NOTUSED">Not Applicable</VegaRadio>
      </VegaRadioGroup>
      {equals(cpcRequest.isTaxExempt, "SALESTAX") ? (
        <VegaInput
          value={cpcRequest.taxAmount?.toString() || ""}
          required={equals(cpcRequest.isTaxExempt, "SALESTAX")}
          data-vega-form="taxAmount"
          type="number"
          maxLength={10}
          maskConfig={{
            type: "number",
            options: {
              precision: 2,
            },
          }}
          onVegaChange={(e) => {
            setCpcRequest({
              type: "change",
              prop: "taxAmount",
              value: e.detail,
            } as ObjectMutateActions<T>);
          }}
          label="Tax Amount"
          prefixIcon="far fa-dollar-sign"
        />
      ) : null}
    </VegaFlex>
  );
}
