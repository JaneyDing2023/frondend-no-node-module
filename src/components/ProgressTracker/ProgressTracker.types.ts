import { Dispatch, ReactNode, SetStateAction } from "react";

export type SetStepDispatcher = Dispatch<SetStateAction<number>>;
export type SetHeaderDispatcher = Dispatch<SetStateAction<string>>;
export type SetSubHeaderDispatcher = Dispatch<SetStateAction<string>>;

export type ContentSlotRenderer = (
  step: number,
  setStep: SetStepDispatcher,
  setAllStepsComplete: VoidFunction,
  setHeader: SetHeaderDispatcher,
  setSubHeader: SetSubHeaderDispatcher
) => ReactNode;
