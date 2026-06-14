import { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";

export function mapImpersonationCookies(cookies?: ReadonlyRequestCookies) {
  const userIdCookie = cookies?.get("ImpersonatedUserId");
  const userNameCookie = cookies?.get("ImpersonatedUserName");

  return [
    userIdCookie ? `${userIdCookie?.name}=${userIdCookie?.value}` : "",
    userNameCookie ? `${userNameCookie?.name}=${userNameCookie?.value}` : "",
  ]
    .filter((v) => v)
    .join("; ");
}
