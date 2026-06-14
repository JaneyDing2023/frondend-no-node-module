import { getServerAuthSession } from "@/app/[locale]/auth/configuration";
import { IProfile } from "@/types/IProfile";
import { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";

/**
 * Resolve the effective user profile for the current request.
 *
 * Priority:
 * 1. If an `ImpersonatedUserId` cookie exists, use that id.
 * 2. Otherwise use `session.user.userId`.
 * 3. If neither are available, uses `0` as a fallback when matching.
 *
 * @param store - The `cookies()` store from `next/headers` for the current request.
 * @param session - The NextAuth `Session` object, or `null` when unauthenticated.
 * @returns The matched `IProfile` from `session.user.profiles`, or `undefined` if not found.
 */
export default function getEffectiveUserProfile(
  store: ReadonlyRequestCookies,
  session: Awaited<ReturnType<typeof getServerAuthSession>> | null
): IProfile | undefined {
  const userId = store.has("ImpersonatedUserId")
    ? Number(store.get("ImpersonatedUserId")?.value)
    : session?.user?.userId;

  return session?.user?.profiles?.find(
    (p: IProfile) => p.userId === (userId ?? 0)
  );
}
