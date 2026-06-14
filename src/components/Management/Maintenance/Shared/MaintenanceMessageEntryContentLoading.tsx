"use client";
import {
  VegaCard,
  VegaFlex,
  VegaProgressTracker,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import { ReactNode } from "react";

const steps = ["Schedule Maintenance", "Draft Message"];

export default function MaintenanceMessageEntryContentLoading({
  header,
}: {
  header: ReactNode;
}) {
  return (
    <>
      {header}
      <VegaCard variant="border" padding="size-32">
        <VegaProgressTracker
          canClickStep={false}
          direction="horizontal"
          current={0}
          completedSteps={[]}
          steps={steps}
        />
        <VegaFlex direction="col" gap="size-20" margin={{ top: "size-20" }}>
          {/* Application Selection Card */}
          <VegaCard variant="border" padding="size-24">
            <VegaFlex direction="col" gap="size-24">
              <VegaSkeleton animated type="ellipse" height="25px" width="10%" />
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton animated />
                <VegaSkeleton
                  animated
                  type="ellipse"
                  height="40px"
                  width="100%"
                />
              </VegaFlex>
            </VegaFlex>
          </VegaCard>

          {/* Timezone Card */}
          <VegaCard variant="border" padding="size-24">
            <VegaFlex direction="col" gap="size-24">
              <VegaSkeleton animated type="ellipse" height="25px" width="10%" />
              <VegaFlex direction="col" gap="size-8">
                <VegaSkeleton animated />
                <VegaSkeleton
                  animated
                  type="ellipse"
                  height="40px"
                  width="100%"
                />
              </VegaFlex>
            </VegaFlex>
          </VegaCard>

          {/* Date Time Selection Card */}
          <VegaCard variant="border" padding="size-24">
            <VegaFlex direction="col" gap="size-24">
              <VegaSkeleton animated type="ellipse" height="25px" width="14%" />
              <VegaFlex direction="row" gap="size-12">
                <VegaFlex direction="col" gap="size-8" flexGrow={1}>
                  <VegaSkeleton animated />
                  <VegaSkeleton
                    animated
                    type="ellipse"
                    height="40px"
                    width="100%"
                  />
                </VegaFlex>
                <VegaFlex direction="col" gap="size-8" flexGrow={1}>
                  <VegaSkeleton animated />
                  <VegaSkeleton
                    animated
                    type="ellipse"
                    height="40px"
                    width="100%"
                  />
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
          </VegaCard>

          <VegaCard variant="border" padding="size-24">
            <VegaFlex direction="col" gap="size-24">
              <VegaSkeleton animated type="ellipse" height="25px" width="14%" />
              <VegaFlex direction="row" gap="size-12">
                <VegaFlex direction="col" gap="size-8" flexGrow={1}>
                  <VegaSkeleton animated />
                  <VegaSkeleton
                    animated
                    type="ellipse"
                    height="40px"
                    width="100%"
                  />
                </VegaFlex>
                <VegaFlex direction="col" gap="size-8" flexGrow={1}>
                  <VegaSkeleton animated />
                  <VegaSkeleton
                    animated
                    type="ellipse"
                    height="40px"
                    width="100%"
                  />
                </VegaFlex>
              </VegaFlex>
            </VegaFlex>
          </VegaCard>

          {/* Next Button */}
          <VegaFlex direction="row" justifyContent="end">
            <VegaSkeleton animated type="ellipse" height="40px" width="8rem" />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
    </>
  );
}
