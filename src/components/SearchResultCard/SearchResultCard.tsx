"use client";

import {
  VegaBox,
  VegaCard,
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaGrid,
} from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function SearchResultCard({
  actionsSlot,
  mainTitleSlot,
  mainSubTitleSlot,
  secondaryTitleSlot,
  secondarySubTitleSlot,
  children,
}: {
  actionsSlot?: ReactNode;
  children?: ReactNode;
  mainTitleSlot: ReactNode;
  mainSubTitleSlot: ReactNode;
  secondaryTitleSlot: ReactNode;
  secondarySubTitleSlot?: ReactNode;
}) {
  return (
    <VegaCard padding="size-20" variant="border">
      <VegaFlex direction={{ S: "col", M: "row" }}>
        <VegaBox flexGrow={1}>
          <VegaGrid column="6-auto" gap="size-8">
            <VegaBox gridColumn="1 / span 5">
              <VegaFlex direction="col" gap="size-8">
                <VegaFlex
                  direction={{ S: "col", M: "row" }}
                  gap={{ S: "size-4", M: "size-12" }}
                  alignItems={{ S: "start", M: "center" }}
                >
                  {mainTitleSlot}
                </VegaFlex>
                <VegaFlex
                  gap={{ S: "size-8", M: "size-20" }}
                  direction={{ S: "col", M: "row" }}
                >
                  {secondaryTitleSlot}
                </VegaFlex>
              </VegaFlex>
            </VegaBox>
            <VegaFlex direction="col" gap="size-8" alignItems="end">
              <VegaFont variant="font-field-label-em">
                {mainSubTitleSlot}
              </VegaFont>
              {secondarySubTitleSlot ? (
                <VegaFlex
                  gap="size-8"
                  alignItems={{ S: "start", M: "center" }}
                  justifyContent="end"
                >
                  {secondarySubTitleSlot}
                </VegaFlex>
              ) : null}
            </VegaFlex>
          </VegaGrid>
          {children ? (
            <VegaBox margin={{ top: "size-12" }}>{children}</VegaBox>
          ) : null}
        </VegaBox>
        <VegaBox>
          <VegaDivider
            direction={{ S: "horizontal", M: "vertical" }}
            variant="primary"
            margin={{
              S: { top: "size-24", bottom: "size-20", left: "0", right: "0" },
              M: { left: "size-24", right: "size-20", top: "0", bottom: "0" },
            }}
          />
        </VegaBox>
        <VegaFlex
          direction={{ S: "row", M: "col" }}
          gap="size-12"
          justifyContent="center"
          alignItems="center"
        >
          {actionsSlot}
        </VegaFlex>
      </VegaFlex>
    </VegaCard>
  );
}
