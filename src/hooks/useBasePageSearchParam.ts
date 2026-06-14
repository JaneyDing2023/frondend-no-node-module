import { useContext } from "react";
import { BasePageSearchParamsContext } from "@/providers/SearchParamProvider";
import { BasePageSearchParamsDispatchContext } from "@/providers/SearchParamProvider";

/**
 * Provides dispatcher for BasePageSearchParamsDispatchContext
 * @returns BasePageSearchParamsDispatchContext
 */
export function useBasePageSearchParamsDispatch() {
  return useContext(BasePageSearchParamsDispatchContext);
}

/**
 * Provides setter for BasePageSearchParamsContext
 * @returns BasePageSearchParamsContext
 */
export function useBasePageSearchParams() {
  return useContext(BasePageSearchParamsContext);
}
