"use client";

import { createContext, Dispatch, useState } from "react";

export const BasePageSearchParamsContext = createContext(new URLSearchParams());

export const BasePageSearchParamsDispatchContext = createContext<
  Dispatch<URLSearchParams>
>(() => {
  throw new Error(
    "BasePageSearchParamsDispatchContext used outside of SearchParamProvider"
  );
});

export function SearchParamProvider({
  children,
}: {
  children: React.ReactNode | React.ReactNode[];
}) {
  const [basePageSearchParam, setBasePageSearchParam] =
    useState<URLSearchParams>(new URLSearchParams());

  return (
    <BasePageSearchParamsContext.Provider value={basePageSearchParam}>
      <BasePageSearchParamsDispatchContext.Provider
        value={setBasePageSearchParam}
      >
        {children}
      </BasePageSearchParamsDispatchContext.Provider>
    </BasePageSearchParamsContext.Provider>
  );
}
