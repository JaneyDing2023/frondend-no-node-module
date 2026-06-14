import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { getLocale } from "next-intl/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerAuthSession } from "./[locale]/auth/configuration";

export async function GET(req: Request) {
  if (process.env.VTPLUS_SKIP_AUTH === "true") {
    const locale = await getLocale();
    const merchant = process.env.VTPLUS_SKIP_AUTH_MERCHANT ?? "demo";

    return NextResponse.redirect(
      new URL(`/vtplus/${locale ?? "en"}/${merchant}`, req.url)
    );
  }

  const session = await getServerAuthSession();
  const locale = await getLocale();
  const store = await cookies();

  if (session && session?.user?.merchant) {
    const profile = getEffectiveUserProfile(store, session);

    return NextResponse.redirect(
      new URL(`/vtplus/${locale}/${profile?.merchant}`, req.url)
    );
  } else {
    return NextResponse.redirect(
      new URL(`/vtplus/${locale ?? "en"}/auth/signin`, req.url)
    );
  }
}
