import {
  genericOAuthClient,
  inferAdditionalFields,
} from "better-auth/client/plugins";
import { nextCookies } from "better-auth/next-js";
import { createAuthClient } from "better-auth/react";
import { auth } from "./configuration";

export const authClient = createAuthClient({
  basePath: "/vtplus/api/auth",
  plugins: [
    genericOAuthClient(),
    nextCookies(),
    inferAdditionalFields<typeof auth>(),
  ],
});
