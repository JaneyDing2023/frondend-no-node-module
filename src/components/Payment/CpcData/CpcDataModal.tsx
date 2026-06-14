"use client";

import useObjectReducer from "@/hooks/useObjectReducer";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { IUpdateCpcDataRequest } from "@/types/IUpdateCpcDataRequest";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaModal,
} from "@globalpayments/vega-react";
import { Authorization, PaymentResponse } from "../../../types/PaymentResponse";
import PurchaseOrderEntry from "./PurchaseOrderEntry";
import TaxInformationEntry from "./TaxInformationEntry";

const getCpcDescription = (cpcInd: string) => {
  if (cpcInd === "S") {
    return "Purchasing Card";
  }
  if (cpcInd === "B") {
    return "Business Card";
  }
  if (cpcInd === "R") {
    return "Corporate Card";
  }
  return "Corporate Card";
};

export default function CpcDataModal({
  open,
  submit,
  onSkip,
  cpcData,
  setCpcData,
  paymentResponse,
}: {
  open: boolean;
  submit: (request: IUpdateCpcDataRequest[]) => void;
  onSkip: VoidFunction;
  cpcData: IUpdateCpcDataRequest;
  setCpcData: (cpcData: IUpdateCpcDataRequest) => void;
  paymentResponse?: PaymentResponse;
}) {
  const [cpcRequest, setCpcRequest] =
    useObjectReducer<IUpdateCpcDataRequest>(cpcData);

  const onSubmit = () => {
    const requestParams: IUpdateCpcDataRequest[] = [];

    paymentResponse?.authorizations?.forEach((a: Authorization) => {
      if (a.Type !== AuthorizationType.Fee) {
        requestParams.push({
          ...cpcRequest,
          taxAmount:
            cpcRequest.isTaxExempt === "SALESTAX"
              ? cpcRequest.taxAmount
              : undefined,
          gatewayTransactionId: Number(a.gatewayReferenceId),
          transactionId: Number(paymentResponse.transactionId),
        });
      } else {
        requestParams.push({
          ...cpcRequest,
          taxAmount: 0,
          isTaxExempt: "NOTUSED",
          gatewayTransactionId: Number(a.gatewayReferenceId),
          transactionId: Number(paymentResponse.transactionId),
        });
      }
    });
    setCpcData(cpcRequest);
    submit(requestParams);
  };

  return (
    <VegaModal
      open={open}
      size={{ L: "40%" }}
      backdrop="static"
      handleClose={() => {
        return true;
      }}
    >
      <div slot="modal-title">
        <VegaFlex direction="col" gap="size-4">
          <VegaFont variant="font-h4" color="text-primary">
            Add Payment Information
          </VegaFont>
          <VegaFont variant="font-p2-short" color="text-secondary">
            We have identified this card as a
            {getCpcDescription(paymentResponse?.cpcIndicator ?? "")}.
          </VegaFont>
          <VegaFont variant="font-p2-short" color="text-secondary">
            Please provide additional information for your payment.
          </VegaFont>
        </VegaFlex>
      </div>
      <VegaForm data-vega-form="cpcModalForm" onVegaFormSubmit={onSubmit}>
        <VegaFlex direction="col" gap="size-20">
          <VegaCard padding="size-24" variant="border">
            <PurchaseOrderEntry
              cpcRequest={cpcRequest}
              setCpcRequest={setCpcRequest}
            />
          </VegaCard>
          <VegaCard padding="size-24" variant="border">
            <TaxInformationEntry
              cpcRequest={cpcRequest}
              setCpcRequest={setCpcRequest}
            />
          </VegaCard>
          <VegaFlex direction="row" gap="size-12" justifyContent="end">
            <VegaButton label="Skip" variant="secondary" onVegaClick={onSkip} />
            <VegaButton label="Save Payment Information" type="submit" />
          </VegaFlex>
        </VegaFlex>
      </VegaForm>
    </VegaModal>
  );
}
