import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import {
  getServerAuthSession,
  Session,
} from "./app/[locale]/auth/configuration";
import { isUserAuthorizedForRoute } from "./app/[locale]/auth/RouteAuthorization";
import { routing } from "./i18n/routing";
import { Role } from "./types/enums/Role";
import { IProfile } from "./types/IProfile";

const publicPages = ["/", "/auth/signin", "/auth/signout"];

const params = (url: string) => {
  const input = url.split("?")[0];
  const pathParts = input.split("/").filter(Boolean);

  // Expected pattern: /:root/:locale/:merchant{/*}?
  // Example: /vtplus/en/merchant/some/path
  return {
    root: pathParts[2] || "",
    locale: pathParts[3] || "",
    merchant: pathParts[4] || "",
    "0": pathParts.slice(5).join("/") || "", // remaining path
  };
};

const intlMiddleware = createIntlMiddleware(routing);

const checkUserAuthorization = async (
  req: NextRequest,
  session: Session,
  response: NextResponse
) => {
  const userId = req.cookies.has("ImpersonatedUserId")
    ? req.cookies.get("ImpersonatedUserId")?.value
    : (session?.user.userId?.toString() ?? "0");
  const profile = session?.user.profiles?.find(
    (p: IProfile) => p.userId.toString() === userId
  );
  const { merchant, ...rest } = params(req.url);
  const cleanUrl = rest["0"] ?? "";
  const isUserAuthorized =
    merchant === "auth"
      ? true
      : await isUserAuthorizedForRoute(
          profile?.role ?? Role.None,
          profile?.claims ?? [],
          profile?.userGroupId ?? 0,
          cleanUrl,
          merchant ?? ""
        );

  if (isUserAuthorized) {
    return response;
  } else {
    const url = req.nextUrl.clone();
    const defaultMerchant =
      merchant ?? profile?.merchant ?? session?.user?.merchant ?? "";

    url.pathname = `/${defaultMerchant}`;
    url.searchParams.append("errorType", "Access Denied");
    url.searchParams.append(
      "error",
      "This profile does not have permission to view the page you tried to access. You have been redirected to the dashboard."
    );

    return NextResponse.redirect(url, {
      status: 303,
      headers: response.headers,
    });
  }
};

//Generate a nonce for Content Security Policy
function getNonce() {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);

  return Buffer.from(array).toString("base64");
}

function getCSPHeader(nonce: string) {
  const isDev = process.env.NODE_ENV !== "production";
  const jscramblerDomain = process.env.JSCRAMBLER_URL;
  const cspHeader = `script-src 'self' 'nonce-${nonce}' blob: ${
    isDev ? "'unsafe-eval'" : ""
  } https://unpkg.com https://cdn.hleb.prd.hlprd.com https://cdn.prd.hlme.hlprd.com https://cdn.pendo.io https://data.pendo.io https://www.gstatic.com ${jscramblerDomain};
    frame-ancestors 'none';`;

  // Replace newline characters and spaces
  const contentSecurityPolicyHeaderValue = cspHeader
    .replace(/\s{2,}/g, " ")
    .trim();

  return contentSecurityPolicyHeaderValue;
}

function setSecurityHeaders(
  response: NextResponse,
  nonce: string,
  cspHeaderValue: string
): void {
  if (response && "headers" in response) {
    response.headers.set("x-nonce", nonce);
    response.headers.set("Content-Security-Policy", cspHeaderValue);
  }
}

export default async function middleware(req: NextRequest) {
  const nonce = getNonce();
  const contentSecurityPolicyHeaderValue = getCSPHeader(nonce);
  const intlResponse = intlMiddleware(req);
  const skipAuth = process.env.VTPLUS_SKIP_AUTH === "true";

  if (skipAuth) {
    setSecurityHeaders(intlResponse, nonce, contentSecurityPolicyHeaderValue);
    return intlResponse;
  }

  // Check for auth token in cookies (Edge Runtime compatible)
  const session = await getServerAuthSession();
  if (!session?.session) {
    return NextResponse.rewrite(new URL("/vtplus/en/auth/signin", req.url));
  }

  const publicPathnameRegex = RegExp(
    `^(/(${routing.locales.join("|")}))?(${publicPages
      .flatMap((p) => (p === "/" ? ["", "/"] : p))
      .join("|")})/?$`,
    "i"
  );
  const isPublicPage = publicPathnameRegex.test(req.nextUrl.pathname);

  if (isPublicPage) {
    intlResponse.headers.set("x-nonce", nonce);
    intlResponse.headers.set(
      "Content-Security-Policy",
      contentSecurityPolicyHeaderValue
    );
    return intlResponse;
  }

  setSecurityHeaders(intlResponse, nonce, contentSecurityPolicyHeaderValue);
  return await checkUserAuthorization(req, session, intlResponse);
}

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
