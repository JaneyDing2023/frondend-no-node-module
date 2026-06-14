"use server";

import {
  getServerAccessToken,
  getServerAuthSession,
} from "@/app/[locale]/auth/configuration";
import { cookies } from "next/headers";

/**
 * Retrieves API authorization details including session, access token, and cookies.
 *
 * This server-side function fetches authentication-related information required for API requests.
 * It runs concurrently to optimize performance by executing all three async operations in parallel.
 *
 * @returns {Promise<{session: Awaited<ReturnType<typeof getServerAuthSession>>, token: Awaited<ReturnType<typeof getServerAccessToken>>, store: Awaited<ReturnType<typeof cookies>>}>}
 * A promise that resolves to an object containing:
 * - `session`: The current server authentication session
 * - `token`: The server access token for API authorization
 * - `store`: The cookies store instance
 *
 * @example
 * ```typescript
 * const { session, token, store } = await getApiAuthorizationDetails();
 * // Use session, token, and store for authenticated API calls
 * ```
 */
export default async function getApiAuthorizationDetails() {
  return Promise.all([
    getServerAuthSession(),
    getServerAccessToken(),
    cookies(),
  ]).then(([session, token, store]) => {
    return { session, token, store };
  });
}
