import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { hasLocale } from "next-intl";

export default async function BillEntryPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { locale, merchant } = await params;
  let localeParam = locale;

  if (!hasLocale(routing.locales, localeParam)) {
    localeParam = routing.defaultLocale;
  }

  redirect({
    href: `/${merchant}/transactions`,
    locale: localeParam,
  });
}
