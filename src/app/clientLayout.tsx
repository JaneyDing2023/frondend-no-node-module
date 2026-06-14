"use client";

import { authClient } from "@/app/[locale]/auth/client";
import PageNotification from "@/components/Common/PageNotification";
import SessionHeartBeat from "@/components/SessionHeartbeat/SessionHeartbeat";
import Sidebar from "@/components/Sidebar/Sidebar";
import TopNavigationBar from "@/components/TopNavigationBar/TopNavigationBar";
import { useMerchants } from "@/hooks/useMerchants";
import { mapRoleToNames } from "@/mappers/mapRoleToNames";
import LoadingProvider from "@/providers/LoadingProvider";
import { TerminalProvider } from "@/providers/TerminalProvider";
import { INavigationLink } from "@/types/NavigationLink";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaThemeManager } from "@globalpayments/vega";
import { VegaAppFooter, VegaBox, VegaFlex } from "@globalpayments/vega-react";
import { useSearchParams } from "next/navigation";
import { defaultTo, find, head, path, propEq } from "ramda";
import { useCallback, useEffect, useState } from "react";
import Idler from "./Idle";

VegaThemeManager.applyBranding("gp");

export function ClientLayout({
  children,
  navLinkRequest,
  params,
  signOutUrl,
  signOutTime,
  vtUrl,
  merchantViewUrl,
  impersonatedUser,
  environment,
}: {
  children: React.ReactNode;
  navLinkRequest: Promise<INavigationLink[]>;
  params: MerchantRoute;
  signOutUrl: string;
  signOutTime: number;
  vtUrl: string;
  merchantViewUrl: string;
  impersonatedUser: string;
  environment: string;
}) {
  const { data: session } = authClient.useSession();
  const [isNavOpen, toggleNav] = useState(true);
  const userMerchants = useMerchants();
  const searchParams = useSearchParams();

  const getMerchantOrDefault = useCallback(
    (merchantName: string = "") => {
      const defaultMerchant = defaultTo(head(userMerchants));

      return defaultMerchant(find(propEq(merchantName, "name"), userMerchants));
    },
    [userMerchants]
  );

  useEffect(() => {
    if (session?.user.providerAccountId) {
      const merchant = getMerchantOrDefault(
        decodeURIComponent(params.merchant)
      );

      if (merchant) {
        //Initialize Pendo
        (
          window as Window &
            typeof globalThis & {
              pendo: {
                initialize: (options: {
                  visitor: {
                    id: string;
                    role: string;
                    hrtl_environment: string;
                  };
                  account: { id: string; name: string; environment: string };
                }) => void;
              };
            }
        ).pendo.initialize({
          visitor: {
            id: path(["user", "providerAccountId"], session), // Required if user is logged in, default creates anonymous ID
            // email:        // Recommended if using Pendo Feedback, or NPS Email
            // full_name:    // Recommended if using Pendo Feedback
            role: mapRoleToNames(path(["user", "role"], session)), // Optional
            hrtl_environment: environment,
            // You can add any additional visitor level key-values here,
            // as long as it's not one of the above reserved names.
          },

          account: {
            id: merchant?.name, // Required if using Pendo Feedback, default uses the value 'ACCOUNT-UNIQUE-ID'
            name: merchant?.friendlyName, // Optional
            environment,
            // is_paying:    // Recommended if using Pendo Feedback
            // monthly_value:// Recommended if using Pendo Feedback
            // planLevel:    // Optional
            // planPrice:    // Optional
            // creationDate: // Optional

            // You can add any additional account level key-values here,
            // as long as it's not one of the above reserved names.
          },
        });
      }
    }
  }, [environment, getMerchantOrDefault, params.merchant, session]);

  return (
    <>
      <SessionHeartBeat />
      <PageNotification
        title={searchParams.get("errorType") ?? ""}
        message={searchParams.get("error") ?? ""}
      />
      <LoadingProvider>
        <TerminalProvider>
          <VegaBox>
            <Sidebar
              isNavOpen={isNavOpen}
              navToggle={toggleNav}
              navLinkRequest={navLinkRequest}
              vtUrl={vtUrl}
              merchantViewUrl={merchantViewUrl}
              impersonatedUser={impersonatedUser}
            />
            <div className="vega-left-nav-content">
              <VegaBox flexGrow={2} padding="size-32">
                <VegaFlex direction="col" gap="size-32">
                  <TopNavigationBar
                    isNavOpen={isNavOpen}
                    navToggle={toggleNav}
                    signOutUrl={signOutUrl}
                    environment={environment}
                  />
                  {children}
                  <VegaAppFooter
                    termOfUseLabel="Terms of use"
                    termOfUseUrlTarget="_blank"
                    privacyPolicyLabel="Privacy Policy"
                    privacyPolicyUrlTarget="_blank"
                  />
                </VegaFlex>
              </VegaBox>
            </div>
          </VegaBox>
          {signOutTime !== 0 ? (
            <Idler signOutUrl={signOutUrl} signOutTime={signOutTime} />
          ) : null}
        </TerminalProvider>
      </LoadingProvider>
    </>
  );
}
