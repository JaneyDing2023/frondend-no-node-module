"use client";

import CardDetail from "@/components/Common/CardDetail";
import PageHeader from "@/components/Common/PageHeader";
import {
  ITransactionEvent,
  ITransactionEventDetail,
} from "@/types/Transaction.types";

import {
  VegaAccordion,
  VegaButton,
  VegaCard,
  VegaChip,
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaIcon,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import { descend, prop, sort } from "ramda";
import { ReactNode, useRef } from "react";

export default function TransactionDatapostContent({
  transactionEvents,
  invertBackground = false,
  headerSlotRender,
  onCancel,
}: {
  transactionEvents: ITransactionEvent[];
  invertBackground?: boolean;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onCancel: VoidFunction;
}) {
  const sortedEvents = useRef<ITransactionEventDetail[] | null>(null);

  if (sortedEvents.current === null) {
    sortedEvents.current = sort(
      descend(prop("index")),
      transactionEvents.map((te, idx) => ({ ...te, index: idx + 1 }))
    );
  }
  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader
              textPrimary="View Data Post Details"
              textSecondary="View the information that was sent and received when processing your transaction."
            />
          )
        : null}
      <VegaFlex direction="col" gap="size-20">
        <VegaFlex gap="size-20" direction="col">
          <VegaFlex direction="col" gap="size-16">
            {sortedEvents.current.map((te) => (
              <VegaCard
                variant="border"
                backgroundColor={
                  invertBackground ? "bg-secondary" : "bg-primary"
                }
                key={te.index}
              >
                <VegaAccordion expand={false}>
                  <div slot="title">
                    <VegaGrid row={2}>
                      <VegaFlex gap="size-12" justifyContent="start">
                        <VegaFont variant="font-h6">{`Attempt #${te.index}`}</VegaFont>
                        <VegaFlex gap="size-12">
                          <VegaChip
                            variant="outlined"
                            size="small"
                            text="DataPost"
                          />
                          <VegaChip
                            variant="outlined"
                            size="small"
                            chipType="status"
                            statusColor={
                              te.isSuccessful
                                ? "bg-status-success"
                                : "bg-status-error"
                            }
                            text={te.isSuccessful ? "Success" : "Failure"}
                          />
                        </VegaFlex>
                      </VegaFlex>
                      <VegaFlex gap="size-8" alignItems="center">
                        <VegaIcon
                          icon="fa-regular fa-clock"
                          color="text-secondary"
                        />
                        <VegaFont
                          variant="font-field-label-sm"
                          color="text-secondary"
                        >
                          {`Sent on ${format(te.createDateUTC ?? "", "MM-dd-yyyy")} at ${format(te.createDateUTC ?? "", "pp")}`}
                          {`(${te.elapsedTime}ms response time)`}
                        </VegaFont>
                      </VegaFlex>
                    </VegaGrid>
                  </div>
                  <div slot="content">
                    <VegaGrid column={1} gap="size-8">
                      <VegaDivider />
                      <CardDetail
                        textPrimary="Request Sent To"
                        textSecondary={te?.endpointUri || "N/A"}
                        outerFlexGap="size-2"
                      />
                      <VegaFlex direction="col" gap="size-2">
                        <VegaFont
                          color="text-primary"
                          variant="font-field-label-em"
                        >
                          Request Information
                        </VegaFont>
                        <VegaCard style={{ overflow: "hidden" }}>
                          <VegaFont
                            color="text-primary"
                            variant="font-field-value"
                          >
                            {te?.requestBody || "N/A"}
                          </VegaFont>
                        </VegaCard>
                      </VegaFlex>
                      <CardDetail
                        textPrimary="Response Status Code"
                        textSecondary={te?.responseStatusCode || "N/A"}
                        outerFlexGap="size-2"
                      />
                      <CardDetail
                        textPrimary="Response Error Message"
                        textSecondary={te?.responseErrorMessage || "N/A"}
                        outerFlexGap="size-2"
                      />
                      <VegaFlex direction="col" gap="size-2">
                        <VegaFont
                          color="text-primary"
                          variant="font-field-label-em"
                        >
                          Response Information
                        </VegaFont>
                        <VegaCard style={{ overflow: "hidden" }}>
                          <VegaFont
                            color="text-primary"
                            variant="font-field-value"
                          >
                            {te?.responseBody || "N/A"}
                          </VegaFont>
                        </VegaCard>
                      </VegaFlex>
                    </VegaGrid>
                  </div>
                </VegaAccordion>
              </VegaCard>
            ))}
          </VegaFlex>
        </VegaFlex>
        <VegaFlex justifyContent="end" gap="size-12">
          <VegaButton
            label="Close"
            variant="secondary"
            onVegaClick={onCancel}
          />
        </VegaFlex>
      </VegaFlex>
    </>
  );
}
