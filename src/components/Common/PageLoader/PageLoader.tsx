"use client";

import styles from "./PageLoader.module.scss";

import { VegaFlex, VegaLoadingIndicator } from "@globalpayments/vega-react";

export default function PageLoader({
  label = "Loading page...",
}: {
  label?: string;
}) {
  return (
    <>
      <div className={styles.overlay} />
      <VegaFlex
        className={styles.overlay}
        justifyContent="center"
        gap="size-20"
        alignItems="center"
      >
        <VegaLoadingIndicator size="large" label={label}></VegaLoadingIndicator>
      </VegaFlex>
    </>
  );
}
