"use client";

import { VegaFlex, VegaLoadingIndicator } from "@globalpayments/vega-react";
import clsx from "clsx";
import { createContext, Dispatch, SetStateAction, useState } from "react";
import styles from "./LoadingProvider.module.scss";

type LoadingState = {
  isLoading: boolean;
  text: string;
};

export const LoadingActionsContext = createContext<
  Dispatch<SetStateAction<LoadingState>>
>(() => {
  throw new Error("LoadingActionsContext used outside of LoadingProvider");
});

export default function LoadingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loadingIndicator, setLoadingIndicator] = useState<LoadingState>({
    isLoading: false,
    text: "Loading...",
  });

  return (
    <LoadingActionsContext.Provider value={setLoadingIndicator}>
      {loadingIndicator.isLoading ? (
        <>
          <div className={clsx(styles.common, styles.overlay)} />
          <VegaFlex
            className={clsx(styles.common, styles.loading)}
            justifyContent="center"
            gap="size-20"
            alignItems="center"
          >
            <VegaLoadingIndicator
              id="loading-indicator"
              size="large"
              label={loadingIndicator.text}
            ></VegaLoadingIndicator>
          </VegaFlex>
        </>
      ) : null}
      {children}
    </LoadingActionsContext.Provider>
  );
}
