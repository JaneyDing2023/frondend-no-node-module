"use client";

import { authClient } from "@/app/[locale]/auth/client";
import MerchantSelector from "@/components/TopNavigationBar/MerchantSelector";
import { usePathname, useRouter } from "@/i18n/navigation";
import { VegaDropdownSourceItem } from "@globalpayments/vega";
import {
  VegaAppHeaderButton,
  VegaBox,
  VegaFlex,
  VegaFont,
} from "@globalpayments/vega-react";
import { VegaAppHeaderButtonCustomEvent } from "@globalpayments/vega/dist/types/components";
import dynamic from "next/dynamic";
import { useSelectedLayoutSegments } from "next/navigation";
import Script from "next/script";
import React, { useMemo, useState } from "react";
import LinkProfileModal from "./LinkProfileModal";
import { pageHeaders } from "./pageHeaders";

const UserGuideModal = dynamic(
  () => import("@/components/TopNavigationBar/UserGuideModal"),
  { ssr: false }
);

const profileOption = {
  key: "1",
  label: "Switch Profile",
  prefixIcon: "fas fa-arrows-repeat",
};
const linkProfileOption = {
  key: "2",
  label: "Link Profile",
  prefixIcon: "fas fa-link",
};
const signOutOption = {
  key: "3",
  label: "Sign out",
  prefixIcon: "fas fa-right-from-bracket",
};

export default function TopNavigationBar({
  isNavOpen,
  navToggle,
  signOutUrl,
  environment,
}: {
  isNavOpen: boolean;
  navToggle: (isOpen: boolean) => void;
  signOutUrl: string;
  environment: string;
}) {
  const { data: session } = authClient.useSession();
  const { push } = useRouter();
  const currentPage = usePathname();
  const segement = useSelectedLayoutSegments();
  const routeSegment = segement[0];
  const pageHeader = routeSegment || "Dashboard";
  const pageDescription = pageHeaders.get(routeSegment || "dashboard");

  const userOptions = useMemo<VegaDropdownSourceItem[]>(
    () => [
      ...(session?.user.profiles?.length > 1 ? [profileOption] : []),
      linkProfileOption,
      signOutOption,
    ],
    [session?.user.profiles?.length]
  );

  const [userGuideModalOpen, setUserGuideModalOpen] = useState(false);
  const [linkProfileModalOpen, setLinkProfileModalOpen] = useState(false);

  const onDropdownClick = async (e: VegaAppHeaderButtonCustomEvent<string>) => {
    //sign out
    if (e.detail === "1") {
      push(`/profile?callbackUrl=${currentPage}`);
    } else if (e.detail === "2") {
      setLinkProfileModalOpen(true);
    } else if (e.detail === "3") {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            push(signOutUrl);
          },
        },
      });
    }
  };

  const onSupportDropdownClick = async (
    e: VegaAppHeaderButtonCustomEvent<string>
  ) => {
    if (e.detail === "userGuide") {
      setUserGuideModalOpen(true);
    }
  };

  const getAppHeaderLabel = () => {
    if (session?.user.name) {
      if (session?.user.name.length <= 52) {
        return session.user.name;
      } else {
        const formattedName = session?.user.name.split(" ");
        return `${formattedName[0]} ${formattedName[1].charAt(0)}`;
      }
    }
    return session?.user.userName;
  };

  return session?.session ? (
    <>
      <Script type="module" src="https://cdn.prd.hlme.hlprd.com/AppTray" />
      <VegaFlex
        justifyContent="space-between"
        flexWrap={{ S: "wrap", M: "nowrap" }}
        gap="size-16"
      >
        <VegaFlex gap="size-12">
          <VegaAppHeaderButton
            id="topNavBarLeftButton"
            showBorder={false}
            avatar={{ icon: "fas fa-bars" }}
            onClick={() => navToggle(!isNavOpen)}
          />
          <VegaFlex direction="col">
            <VegaFont
              variant="font-h4"
              color="text-primary"
              style={{ textTransform: "capitalize" }}
            >
              {pageHeader}
            </VegaFont>
            <VegaFont variant="font-h6" color="text-secondary">
              {pageDescription}
            </VegaFont>
          </VegaFlex>
        </VegaFlex>
        <VegaFlex direction="row" gap="size-16" alignItems="start">
          <VegaBox id="merchantSelectorBox" flexGrow={1} justifySelf="end">
            <MerchantSelector environment={environment} />
          </VegaBox>
          <VegaAppHeaderButton
            id="helpButton"
            avatar={{
              icon: "far fa-circle-question",
            }}
            dropdown={{
              source: [
                {
                  key: "userGuide",
                  label: "User Guide",
                  prefixIcon: "far fa-book-bookmark",
                },
              ],
            }}
            onVegaDropdownClick={onSupportDropdownClick}
            showMenuArrowIcon={false}
          />
          {React.createElement("app-tray", { env: "dev", size: "v-default" })}
          <VegaAppHeaderButton
            id="userSessionButton"
            label={getAppHeaderLabel()}
            avatar={{
              fallbackText: session.user?.name
                ?.split(", ")
                .map((w: string) => w[0])
                .reverse()
                .join(""),
            }}
            showMenuArrowIcon={true}
            onVegaDropdownClick={onDropdownClick}
            dropdown={{
              source: userOptions,
            }}
          />
        </VegaFlex>
      </VegaFlex>
      {userGuideModalOpen ? (
        <UserGuideModal
          open={userGuideModalOpen}
          setOpen={setUserGuideModalOpen}
        />
      ) : null}
      {linkProfileModalOpen ? (
        <LinkProfileModal
          open={linkProfileModalOpen}
          setOpen={setLinkProfileModalOpen}
        />
      ) : null}
    </>
  ) : null;
}
