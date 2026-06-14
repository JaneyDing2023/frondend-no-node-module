import { getNavigationLinks } from "@/app/api/NavigationActions";
import { impersonatedUserNameKey } from "@/app/api/types/ImpersonatedUserKeys";
import { getUserMerchants } from "@/app/api/UserActions";
import { MerchantsProvider } from "@/providers/MerchantsProvider";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { cookies } from "next/headers";
import { create } from "../../../../logger";
import { ClientLayout } from "../../clientLayout";

export default async function MerchantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<MerchantRoute>;
}) {
  const resolvedParams = await params;
  const store = await cookies();
  const userName = store.get(impersonatedUserNameKey);
  const merchantsRequest = getUserMerchants();
  const navLinkRequest = getNavigationLinks(resolvedParams.merchant);

  const logger = create({
    method: "MerchantLayout",
    userName: userName,
  });

  logger.info(
    `VTPLUS_ENVIRONMENT is: '${process.env.VTPLUS_ENVIRONMENT || "Unknown"}'`
  );

  return (
    <MerchantsProvider merchantsRequest={merchantsRequest}>
      <ClientLayout
        navLinkRequest={navLinkRequest}
        params={resolvedParams}
        signOutUrl={process.env.SIGNOUT_BASE_URL || ""}
        signOutTime={Number(process.env.SIGNOUT_IDLE_TIME) || 0}
        vtUrl={process.env.VIRTUAL_TERMINAL_URL || ""}
        merchantViewUrl={process.env.MERCHANT_VIEW_URL || ""}
        impersonatedUser={userName?.value ?? ""}
        environment={(
          process.env.VTPLUS_ENVIRONMENT || "Unknown"
        ).toLowerCase()}
      >
        {children}
      </ClientLayout>
    </MerchantsProvider>
  );
}
