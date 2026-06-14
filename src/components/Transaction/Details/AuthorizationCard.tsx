import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { IAuthorization } from "@/types/Transaction.types";
import {
  VegaBox,
  VegaCard,
  VegaChip,
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import { useRef } from "react";

export default function AuthorizationCard({
  authorization,
}: {
  authorization: IAuthorization;
}) {
  const batchInfo = useRef<string | null>(null);
  const paymentMethod = useRef<string | null>(null);

  if (batchInfo.current === null) {
    batchInfo.current = authorization.batchCloseDate
      ? `Closed ${format(authorization.batchCloseDate, "MM-dd-yyyy")} at ${format(authorization.batchCloseDate, "hh:mm:ssaa")}`
      : "Batch not closed";
  }

  if (paymentMethod.current === null) {
    paymentMethod.current = `${FriendlyPaymentMethod({ paymentMethod: authorization.paymentMethod })} ending in ${authorization.maskedAccountNumber}`;
  }

  return (
    <VegaCard variant="border" padding="size-24" margin={{ top: "size-8" }}>
      <VegaBox margin={{ bottom: "size-12" }}>
        <VegaFlex gap="size-40" alignItems="center">
          <VegaFlex gap="size-20" alignItems="center">
            <VegaFont variant="font-h6">Authorization</VegaFont>
            <VegaChip
              variant="outlined"
              size="small"
              text={
                authorization.authorizationType === AuthorizationType.Base
                  ? "Base"
                  : "Fee"
              }
            />
          </VegaFlex>
          <VegaFont variant="font-field-value">
            Reference No. {authorization.referenceNumber}
          </VegaFont>
          <VegaFont variant="font-field-value">
            Auth Code {authorization.authCode}
          </VegaFont>
        </VegaFlex>
      </VegaBox>
      <VegaDivider margin={{ bottom: "size-24" }} />
      <VegaFlex justifyContent="space-between" alignItems="start">
        <VegaFlex gap="size-8" alignItems="baseline">
          <VegaIcon icon="fa-regular fa-clock"></VegaIcon>
          <VegaFlex direction="col">
            <VegaFont variant="font-field-value">
              Batch #{authorization.gatewayBatchID || "N/A"}
            </VegaFont>
            <VegaFont variant="font-field-value">{batchInfo.current}</VegaFont>
          </VegaFlex>
        </VegaFlex>
        <VegaFlex gap="size-8" alignItems="baseline">
          <VegaIcon icon="fa-regular fa-shield-halved"></VegaIcon>
          <VegaFlex direction="col" gap="size-8">
            <VegaChip
              variant="outlined"
              size="small"
              text={authorization.avsResultText || "N/A"}
            />
            <VegaChip
              variant="outlined"
              size="small"
              text={authorization.cvvResultText || "N/A"}
            />
          </VegaFlex>
        </VegaFlex>
        <VegaFlex gap="size-8" alignItems="center">
          <VegaIcon icon="fa-regular fa-wallet" />
          <VegaFont variant="font-field-value">
            {paymentMethod.current}
          </VegaFont>
        </VegaFlex>
      </VegaFlex>
    </VegaCard>
  );
}
