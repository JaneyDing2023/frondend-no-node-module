import { IProfile } from "@/types/IProfile";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { customSession, genericOAuth } from "better-auth/plugins";
import { headers } from "next/headers";
import { getGlobalDispatcher, ProxyAgent, setGlobalDispatcher } from "undici";

export const sessionMaxAge = 900; //15 minutes
const useMockApi = process.env.VTPLUS_MOCK_API === "true";

const mockSession: Session = {
  session: {
    id: "mock-session",
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: 1,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    token: "mock-session-token",
  },
  user: {
    id: "1",
    email: "mock.user@example.com",
    emailVerified: true,
    name: "Mock User",
    userId: 1,
    merchant: process.env.VTPLUS_SKIP_AUTH_MERCHANT ?? "demo",
    providerAccountId: "mock-provider-account",
    userName: "mock.user",
    profiles: [
      {
        userName: "mock.user",
        firstName: "Mock",
        lastName: "User",
        userId: 1,
        role: 1,
        merchant: process.env.VTPLUS_SKIP_AUTH_MERCHANT ?? "demo",
        claims: [],
        userGroupId: 1,
      } as IProfile,
    ],
  },
};

if (process.env.http_proxy) {
  const defaultDispatcher = getGlobalDispatcher();

  const proxyAgent = new ProxyAgent({
    uri: process.env.http_proxy,
    connect: {
      rejectUnauthorized: true,
      timeout: 60000,
    },
  });

  const originalDispatch = proxyAgent.dispatch.bind(proxyAgent);
  proxyAgent.dispatch = function (opts, handler) {
    if (opts.origin && new URL(opts.origin).protocol === "https:") {
      return originalDispatch(opts, handler);
    }
    return defaultDispatcher.dispatch(opts, handler);
  };

  setGlobalDispatcher(proxyAgent);
}

export const auth = betterAuth({
  basePath: "/api/auth",
  logger: {
    level: "debug",
  },
  timeout: 60000,
  session: {
    cookieCache: {
      enabled: true,
      refreshCache: true,
      maxAge: sessionMaxAge,
    },
    updateAge: 86400, // 1 day in seconds
    expiresIn: 604800, // 7 days in seconds
  },
  // https://github.com/better-auth/better-auth/discussions/5126
  // https://github.com/better-auth/better-auth/issues/5149
  user: {
    additionalFields: {
      merchant: {
        type: "string",
        input: false,
      },
      userId: {
        type: "string",
        input: false,
      },
      providerAccountId: {
        type: "string",
        input: false,
      },
      userName: {
        type: "string",
        input: false,
      },
      profiles: {
        type: "json",
        input: false,
        required: false,
      },
    },
  },
  plugins: [
    nextCookies(),
    genericOAuth({
      config: [
        {
          providerId: "azure-ad-b2c",
          clientId: process.env.AZURE_AD_B2C_CLIENT_ID || "",
          clientSecret: process.env.AZURE_AD_B2C_CLIENT_SECRET || "",
          discoveryUrl: process.env.AZURE_AD_B2C_WELL_KNOWN || "",
          pkce: true,
          authorizationUrlParams: {
            scope: `openid offline_access profile email ${process.env.AZURE_AD_B2C_CLIENT_ID}`,
          },
          redirectURI: `${process.env.BETTER_AUTH_URL}/vtplus/api/auth/callback/azure-ad-b2c`,
        },
      ],
    }),
    customSession(async (sessionData, ctx) => {
      const { user, session } = sessionData;

      const accessToken = await auth.api.getAccessToken({
        body: {
          providerId: "azure-ad-b2c",
        },
        headers: ctx.headers,
      });

      if (!accessToken?.accessToken) {
        return {
          user,
          session,
        };
      }

      const result = await fetch(`${process.env.VTPLUS_BASE_API_URL}/user`, {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${accessToken.accessToken}`,
        },
      });

      if (result.ok) {
        const json: Record<string, unknown> = await result.json();

        return {
          user: {
            ...user,
            id: json.userId,
            emailVerified: true,
            email: json.email,
            userId: Number(json.userId),
            providerAccountId: json.providerAccountId,
            userName: json.userName,
            name:
              (json.firstName && json.lastName
                ? `${json.firstName} ${json.lastName}`
                : null) ||
              user?.name ||
              json.userName,
            merchant: json.merchant,
            profiles: [
              {
                userName: json.userName,
                firstName: json.firstName,
                lastName: json.lastName,
                userId: Number(json.userId),
                role: json.role,
                merchant: json.merchant,
                claims: json.claims,
                userGroupId: json.userGroupId,
              } as IProfile,
            ].concat((json.profiles as IProfile[]) || []),
          },
          session,
        };
      }

      return {
        user,
        session,
      };
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
});

export const getServerAuthSession = async (): Promise<Session> => {
  if (useMockApi) {
    return mockSession;
  }

  return auth.api.getSession({ headers: await headers() }) as unknown as Session;
};

export const getServerAccessToken = async () => {
  if (useMockApi) {
    return {
      accessToken: "mock-access-token",
    } as Awaited<ReturnType<typeof auth.api.getAccessToken>>;
  }

  return auth.api.getAccessToken({
    body: {
      providerId: "azure-ad-b2c",
    },
    headers: await headers(),
  });
};

export type Session = {
  session: {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    userId: number;
    expiresAt: Date;
    token: string;
    ipAddress?: string | null | undefined;
    userAgent?: string | null | undefined;
  };
  user: {
    id: string;
    email: string;
    emailVerified: boolean;
    name: string;
    userId: number;
    merchant: string;
    providerAccountId: string;
    userName: string;
    profiles: IProfile[];
  };
} | null;
