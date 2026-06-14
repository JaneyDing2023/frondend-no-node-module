"use client";

import { VegaFlex, VegaProgressTracker } from "@globalpayments/vega-react";
import PageHeader from "../Common/PageHeader";
import { ReactNode, useState } from "react";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { ContentSlotRenderer } from "./ProgressTracker.types";

export default function ProgressTracker({
  contentSlot,
  headerSlot,
  steps,
}: {
  contentSlot: ContentSlotRenderer;
  headerSlot: (children: ReactNode) => ReactNode;
  steps: string[];
}) {
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(steps);
  const [header, setHeader] = useState("");
  const [subHeader, setSubHeader] = useState("");

  return (
    <>
      {headerSlot
        ? headerSlot(
            <PageHeader textPrimary={header} textSecondary={subHeader} />
          )
        : null}
      <VegaFlex direction="col" gap="size-20">
        <VegaProgressTracker
          canClickStep={false}
          direction="horizontal"
          current={step}
          completedSteps={completedSteps}
          steps={steps}
        />
        {contentSlot(step, setStep, setAllComplete, setHeader, setSubHeader)}
      </VegaFlex>
    </>
  );
}
