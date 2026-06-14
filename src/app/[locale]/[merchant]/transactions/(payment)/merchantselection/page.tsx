import { getMerchantMultiBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { getUserMerchants } from "@/app/api/UserActions";
import MerchantSelectionModal from "@/components/Transaction/MerchantSelection/MerchantSelectionModal";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { hasLocale } from "next-intl";
import { head } from "ramda";

export default async function MerchantSelection({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const resolvedParams = await params;
  const merchantsResponse = await getUserMerchants();

  if (merchantsResponse.isSuccessful) {
    if (merchantsResponse.merchants.length > 1) {
      return <MerchantSelectionModal />;
    } else {
      const configs = await getMerchantMultiBillConfiguration(
        resolvedParams.merchant
      );

      if (configs.isSuccessful) {
        let locale = resolvedParams.locale;

        if (!hasLocale(routing.locales, locale)) {
          locale = routing.defaultLocale;
        }

        redirect({
          href: `/${head(merchantsResponse.merchants)?.name}/transactions/${configs.merchantConfigValues.isAcceptingBlindPayments ? (configs.merchantConfigValues.multipleBillPaymentsAllowed ? "billentry/multiple" : "billentry/single") : "search"}`,
          locale,
        });
      } else {
        throw new Error("Unable to load merchant configurations");
      }
    }
  } else {
    throw new Error("Unable to load merchants");
  }
}
