"use client";

import { authClient } from "@/app/[locale]/auth/client";
import { VegaFlex, VegaLoadingIndicator } from "@globalpayments/vega-react";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import styles from "./page.module.scss";

export default function ClientSignin() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const { data } = authClient.useSession();

  useEffect(() => {
    async function handleAuth() {
      if (!data?.session) {
        await authClient.signIn.oauth2({
          providerId: "azure-ad-b2c",
          callbackURL: callbackUrl || "/vtplus",
        });
      }
    }
    handleAuth();
  }, [callbackUrl, data?.session]);

  return (
    <>
      <div className={styles.overlay} />
      <VegaFlex
        className={styles.overlay}
        justifyContent="center"
        gap="size-20"
        alignItems="center"
      >
        <VegaLoadingIndicator
          size="large"
          label="Processing login..."
        ></VegaLoadingIndicator>
      </VegaFlex>
    </>
  );
}
