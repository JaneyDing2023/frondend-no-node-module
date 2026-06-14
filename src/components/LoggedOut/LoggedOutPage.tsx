"use client";

import { authClient } from "@/app/[locale]/auth/client";
import { deleteProfile } from "@/app/api/ProfileActions";
import LoggedOut from "@/components/images/Loggedout";
import { useRouter } from "@/i18n/navigation";
import { VegaThemeManager } from "@globalpayments/vega";
import {
  VegaAppFooter,
  VegaBox,
  VegaBrandLogo,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
} from "@globalpayments/vega-react";
import { useEffect } from "react";

VegaThemeManager.applyBranding("gp");

export default function LoggedOutPage() {
  const { data: status } = authClient.useSession();
  const { replace } = useRouter();

  useEffect(() => {
    if (!status?.session) {
      deleteProfile();
    }
  }, [status]);

  return (
    <VegaFlex gap="size-112" direction="col">
      <VegaBox
        padding={{ y: "size-24", x: "size-40" }}
        backgroundColor="bg-primary"
      >
        <VegaFlex direction="col" gap="size-8">
          <VegaBrandLogo />
          <VegaFont color="text-secondary">Virtual Terminal+</VegaFont>
        </VegaFlex>
      </VegaBox>

      <VegaFlex alignItems="center" justifyContent="center" gap="size-40">
        <LoggedOut altText="User logged out" />
        <VegaCard padding={{ y: "size-64", x: "size-40" }}>
          <VegaFlex direction="col" gap="size-16" justifyContent="center">
            <VegaFont variant="font-h4" textAlign="center" color="text-primary">
              {!status?.session
                ? "You're logged out."
                : "We're logging you out."}
            </VegaFont>
            <VegaFont textAlign="center">
              Log in to your Global Payments merchant account to access all of
              what Virtual Terminal+ has to offer.
            </VegaFont>
            {!status?.session ? (
              <VegaFlex justifyContent="center" gap="size-12">
                <VegaButton
                  label="Log In"
                  variant="primary"
                  onVegaClick={() => {
                    replace("/auth/signin");
                  }}
                />
              </VegaFlex>
            ) : null}
          </VegaFlex>
        </VegaCard>
      </VegaFlex>

      <VegaFlex justifyContent="center">
        <VegaAppFooter
          termOfUseLabel="Terms of use"
          privacyPolicyLabel="Privacy Policy"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
