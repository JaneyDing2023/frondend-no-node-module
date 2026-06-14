import { take } from "ramda";
import { Dispatch, SetStateAction, useEffect, useState } from "react";

export function useProgressStepTracker(
  steps: string[]
): [
  currentStep: number,
  completedSteps: string[],
  setCurrentStep: Dispatch<SetStateAction<number>>,
  setAllComplete: VoidFunction,
] {
  const [step, setStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    setCompletedSteps(take(step, steps));
  }, [step, steps]);

  const setAllComplete = () => {
    setCompletedSteps(steps);
  };

  return [step, completedSteps, setStep, setAllComplete];
}
