import { routing } from "@/i18n/routing";
import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Script from "next/script";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Global Payments Billpay - VT+",
  description: "VT+ - Global Payments",
};

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  // Get nonce from headers
  const { locale } = await params;
  const nonce = (await headers()).get("x-nonce");

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <>
      <Script id="pendo" nonce={nonce ?? undefined}>
        {`(function(apiKey){
          (function(p,e,n,d,o){var v,w,x,y,z;o=p[d]=p[d]||{};o._q=o._q||[];
          v=['initialize','identify','updateOptions','pageLoad','track'];for(w=0,x=v.length;w<x;++w)(function(m){
              o[m]=o[m]||function(){o._q[m===v[0]?'unshift':'push']([m].concat([].slice.call(arguments,0)));};})(v[w]);
              y=e.createElement(n);y.async=!0;y.src='https://cdn.pendo.io/agent/static/'+apiKey+'/pendo.js';
              z=e.getElementsByTagName(n)[0];z.parentNode.insertBefore(y,z);})(window,document,'script','pendo');
      })('${process.env.VTPLUS_PENDO_KEY}');`}
      </Script>
      <Script id="vtplus-jscrambler-agent" nonce={nonce ?? undefined}>
        {`
          function appendJscramblerScript() {
            const url = '${process.env.JSCRAMBLER_URL}';

            if (!url) {
              console.warn('Jscrambler agent could not be loaded: missing jscrambler url');
              return;
            }

            const el = document.createElement('script');
            el.id = "vtplus-jscrambler-agent-script";
            el.src = url;
            el.async = true;
            el.defer = true;
            document.head.appendChild(el);
          }

          appendJscramblerScript();
          `}
      </Script>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </>
  );
}
