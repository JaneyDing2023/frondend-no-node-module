"use client";

import { INavigationLink } from "@/types/NavigationLink";
import { VegaLeftNavCustomEvent } from "@globalpayments/vega";
import {
  VegaDivider,
  VegaFlex,
  VegaLeftNav,
  VegaLeftNavLink,
  VegaLeftNavSection,
} from "@globalpayments/vega-react";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useParams, useSelectedLayoutSegment } from "next/navigation";
import { concat, isEmpty, unless } from "ramda";
import { use, useState, useEffect } from "react";
import DeviceManager from "./DeviceManager/DeviceManager";

export default function Sidebar({
  isNavOpen,
  navToggle,
  navLinkRequest,
  merchantViewUrl,
  impersonatedUser,
}: {
  isNavOpen: boolean;
  navToggle: (isOpen: boolean) => void;
  navLinkRequest: Promise<INavigationLink[]>;
  vtUrl: string;
  merchantViewUrl: string;
  impersonatedUser: string;
}) {
  const navLinks = use(navLinkRequest);
  const params = useParams();
  const locale = useLocale();
  const segment = useSelectedLayoutSegment();

  // Left nav not support SSR, need to wait until mounted on client to render
  const [isClientMounted, setIsClientMounted] = useState(false);
  useEffect(() => {
    setIsClientMounted(true);
  }, []);
  if (!isClientMounted) {
    return null;
  }

  return (
    <VegaLeftNav
      headerConfig={{
        subtitle: "Virtual Terminal +",
      }}
      open={isNavOpen}
      showAsOverlay={false}
      autoCollapseOnOverlay={true}
      onVegaStateUpdate={(e: VegaLeftNavCustomEvent<string>) =>
        navToggle(e.detail === "open")
      }
    >
      {navLinks
        ? navLinks.map((n: INavigationLink) => (
            <Link
              href={`/${locale}/${params.merchant}${unless(isEmpty, concat("/"))(n.route)}`}
              key={n.title}
              prefetch={true}
              passHref={true}
              legacyBehavior={true}
            >
              <VegaLeftNavLink
                id={`SideNavbar_${n.title}`}
                icon={n.icon}
                selected={n.route === (segment ?? "")}
              >
                {n.title}
              </VegaLeftNavLink>
            </Link>
          ))
        : null}
      <VegaFlex direction="col" gap="size-20" margin={{ top: "size-20" }}>
        <VegaDivider />
        <VegaLeftNavSection sectionHeader={{ title: "Other Apps" }}>
          <VegaLeftNavLink
            id="VTplus_To_MV"
            icon={`far fa-arrow-up-right-from-square`}
            target="_self"
            url={merchantViewUrl}
          >
            Merchant View
          </VegaLeftNavLink>
        </VegaLeftNavSection>
      </VegaFlex>
      <div slot="footer-slot">
        <DeviceManager impersonatedUser={impersonatedUser} />
      </div>
    </VegaLeftNav>
  );
}
