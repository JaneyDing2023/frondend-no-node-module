import { getMerchantPaymentPlanConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import {
  getMerchantBooleanConfiguration,
  getUserGroupConfiguration,
} from "@/app/api/MiddlewareActions";
import { ClaimType } from "@/types/enums/ClaimType";
import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import { Role } from "@/types/enums/Role";
import { and, any, flip, includes, not, or } from "ramda";

interface IRouteMap {
  children: Map<string, IRouteMap>;
  authorized: (
    userRole: Role,
    userClaims: ClaimType[],
    merchant: string,
    userGroupId: number
  ) => Promise<boolean>;
}

function includesAny<T>(a: T[], b: T[]) {
  return any(flip(includes)(a), b);
}

async function authorizeVirtualTerminalAccess(
  userRole: Role,
  userClaims: ClaimType[],
  merchant: string,
  userGroupId: number
): Promise<boolean> {
  if (userGroupId) {
    const group = await getUserGroupConfiguration(userGroupId);
    if (group.isSuccessful) {
      return !group.group.preventVirtualTerminalAccess;
    }
  }
  return false;
}

export const billUploadRoles = [Role.GroupAdmin, Role.MerchantAdmin];
export const adminRoles = [Role.GroupAdmin, Role.MerchantAdmin];
export const manageBillsClaims = [ClaimType.ManageBills];
export const manageFormsClaims = [ClaimType.CreatePaymentPlanInMerchantView];
export const routeAuthorizationMap: Map<string, IRouteMap> = new Map([
  [
    "",
    {
      children: new Map<string, IRouteMap>(),
      authorized: () => {
        return Promise.resolve(true);
      },
    },
  ],
  [
    "transactions",
    {
      children: new Map<string, IRouteMap>([
        [
          "futuredated",
          {
            children: new Map<string, IRouteMap>(),
            authorized: async (
              userRole: Role,
              userClaims: ClaimType[],
              merchant: string,
              userGroupId: number
            ) => {
              if (merchant && userGroupId) {
                const [group, config] = await Promise.all([
                  getUserGroupConfiguration(userGroupId),
                  getMerchantBooleanConfiguration(merchant, [
                    ConfigurationKey.FutureDatedPaymentsAllowed,
                  ]),
                ]);

                if (config.isSuccessful && group.isSuccessful) {
                  return (
                    config.merchantConfigValues.FutureDatedPaymentsAllowed &&
                    !group.group.preventVirtualTerminalAccess
                  );
                }
              }
              return false;
            },
          },
        ],
        [
          "search",
          {
            children: new Map<string, IRouteMap>(),
            authorized: authorizeVirtualTerminalAccess,
          },
        ],
        [
          "scheduledpayments",
          {
            children: new Map<string, IRouteMap>([
              [
                "add",
                {
                  children: new Map<string, IRouteMap>(),
                  authorized: async (
                    userRole: Role,
                    userClaims: ClaimType[],
                    merchant: string,
                    userGroupId: number
                  ) => {
                    return userClaims.includes(
                      ClaimType.CreatePaymentPlanInMerchantView
                    );
                  },
                },
              ],
              [
                "[id]",
                {
                  children: new Map<string, IRouteMap>([
                    [
                      "details",
                      {
                        children: new Map<string, IRouteMap>(),
                        authorized: async (
                          userRole: Role,
                          userClaims: ClaimType[],
                          merchant: string,
                          userGroupId: number
                        ) => userClaims.includes(ClaimType.ViewPaymentPlans),
                      },
                    ],
                  ]),
                  authorized: () => Promise.resolve(true),
                },
              ],
            ]),
            authorized: async (
              userRole: Role,
              userClaims: ClaimType[],
              merchant: string,
              userGroupId: number
            ) => {
              if (
                merchant &&
                includesAny(userClaims, [
                  ClaimType.ViewPaymentPlans,
                  ClaimType.CreatePaymentPlanInMerchantView,
                ])
              ) {
                const configRequest =
                  getMerchantPaymentPlanConfiguration(merchant);
                const authRequest = authorizeVirtualTerminalAccess(
                  userRole,
                  userClaims,
                  merchant,
                  userGroupId
                );

                const [config, auth] = await Promise.all([
                  configRequest,
                  authRequest,
                ]);

                if (config.isSuccessful) {
                  return (
                    (config.merchantConfigValues.allowPaymentPlans ||
                      config.merchantConfigValues.allowRecurringPayments) &&
                    auth
                  );
                }
              }

              return false;
            },
          },
        ],
        [
          "paymentsummary",
          {
            children: new Map<string, IRouteMap>(),
            authorized: authorizeVirtualTerminalAccess,
          },
        ],
        [
          "merchantselection",
          {
            children: new Map<string, IRouteMap>(),
            authorized: authorizeVirtualTerminalAccess,
          },
        ],
        [
          "bills",
          {
            children: new Map<string, IRouteMap>(),
            authorized: authorizeVirtualTerminalAccess,
          },
        ],
        [
          "billentry",
          {
            children: new Map<string, IRouteMap>(),
            authorized: authorizeVirtualTerminalAccess,
          },
        ],
      ]),
      authorized: () => {
        return Promise.resolve(true);
      },
    },
  ],
  [
    "customers",
    {
      children: new Map<string, IRouteMap>(),
      authorized: () => {
        return Promise.resolve(true);
      },
    },
  ],
  [
    "profile",
    {
      children: new Map<string, IRouteMap>(),
      authorized: () => {
        return Promise.resolve(true);
      },
    },
  ],
  [
    "management",
    {
      children: new Map<string, IRouteMap>([
        [
          "billtypes",
          {
            children: new Map<string, IRouteMap>(),
            authorized: (userRole: Role) => {
              return Promise.resolve(includesAny(adminRoles, [userRole]));
            },
          },
        ],
        [
          "payorfields",
          {
            children: new Map<string, IRouteMap>(),
            authorized: (userRole: Role) => {
              return Promise.resolve(includesAny(adminRoles, [userRole]));
            },
          },
        ],
        [
          "bills",
          {
            children: new Map<string, IRouteMap>(),
            authorized: async (
              userRole: Role,
              userClaims: ClaimType[],
              merchant: string
            ) => {
              if (
                not(includesAny(manageBillsClaims, userClaims)) ||
                !merchant
              ) {
                return false;
              }

              const results = await getMerchantBooleanConfiguration(merchant, [
                ConfigurationKey.IsAcceptingBlindPayments,
              ]);

              return Promise.resolve(
                results.isSuccessful
                  ? not(results.merchantConfigValues.IsAcceptingBlindPayments)
                  : false
              );
            },
          },
        ],
        [
          "billupload",
          {
            children: new Map<string, IRouteMap>(),
            authorized: async (
              userRole: Role,
              userClaims: ClaimType[],
              merchant: string
            ) => {
              if (not(includesAny(billUploadRoles, [userRole])) || !merchant) {
                return false;
              }

              const results = await getMerchantBooleanConfiguration(merchant, [
                ConfigurationKey.IsAcceptingBlindPayments,
              ]);

              return Promise.resolve(
                results.isSuccessful
                  ? not(results.merchantConfigValues.IsAcceptingBlindPayments)
                  : false
              );
            },
          },
        ],
        [
          "users",
          {
            children: new Map<string, IRouteMap>(),
            authorized: async (
              userRole: Role,
              userClaims: ClaimType[],
              merchant: string,
              userGroupId: number
            ) => {
              if (
                not(includesAny(adminRoles, [userRole])) ||
                !merchant ||
                !userGroupId
              ) {
                return false;
              }

              const result = await getUserGroupConfiguration(userGroupId);
              if (result.isSuccessful) {
                return Promise.resolve(
                  result.isSuccessful
                    ? result.group.allowUserAdministration
                    : false
                );
              }
              return false;
            },
          },
        ],
        [
          "maintenance",
          {
            children: new Map<string, IRouteMap>(),
            authorized: (userRole: Role) => {
              return Promise.resolve(includesAny(adminRoles, [userRole]));
            },
          },
        ],
        [
          "credentials",
          {
            children: new Map<string, IRouteMap>(),
            authorized: (userRole: Role) => {
              return Promise.resolve(includesAny(adminRoles, [userRole]));
            },
          },
        ],
        [
          "forms",
          {
            children: new Map<string, IRouteMap>(),
            authorized: async (
              userRole: Role,
              userClaims: ClaimType[],
              merchant: string
            ) => {
              if (merchant) {
                const results = await getMerchantBooleanConfiguration(
                  merchant,
                  [
                    ConfigurationKey.AllowRecurringPayments,
                    ConfigurationKey.AllowPaymentPlans,
                  ]
                );

                if (results.isSuccessful) {
                  return Promise.resolve(
                    and(
                      includesAny(manageFormsClaims, userClaims),
                      or(
                        results.merchantConfigValues.AllowPaymentPlans,
                        results.merchantConfigValues.AllowRecurringPayments
                      )
                    )
                  );
                }
              }

              return false;
            },
          },
        ],
        [
          "receipttext",
          {
            children: new Map<string, IRouteMap>(),
            authorized: (userRole: Role) => {
              return Promise.resolve(includesAny(adminRoles, [userRole]));
            },
          },
        ],
      ]),
      authorized: async (
        userRole: Role,
        userClaims: ClaimType[],
        merchant: string
      ) => {
        //MerchantAdmin and GroupAdmin always have access
        if (includesAny(billUploadRoles, [userRole])) {
          return Promise.resolve(true);
        }

        if (merchant) {
          const results = await getMerchantBooleanConfiguration(merchant, [
            ConfigurationKey.IsAcceptingBlindPayments,
            ConfigurationKey.AllowRecurringPayments,
            ConfigurationKey.AllowPaymentPlans,
          ]);

          if (results.isSuccessful) {
            //If user has Manage Bills claim and blind payments are allowed
            if (
              and(
                not(results.merchantConfigValues.IsAcceptingBlindPayments),
                includesAny(manageBillsClaims, userClaims)
              )
            ) {
              return true;
            }

            //If user has Manage Forms claim and merchant allows either payment plans or recurring payments
            if (
              and(
                includesAny(manageFormsClaims, userClaims),
                or(
                  results.merchantConfigValues.AllowPaymentPlans,
                  results.merchantConfigValues.AllowRecurringPayments
                )
              )
            ) {
              return true;
            }
          }
        }

        return false;
      },
    },
  ],
]);

/**
 * Checks if a user is authorized to access a specific route based on their role, claims, and merchant configuration. Authorization is granted only if all required checks pass.
 *
 * @param {Role} role - The user's role to check against allowed roles for the route.
 * @param {ClaimType[]} claims - The user's claims to check against allowed claims for the route.
 * @param {string} route - The route path (with base, locale, and merchant removed), e.g., 'management/bills'.
 * @param {string} merchant - The merchant identifier. If not provided, configuration checks are skipped.
 * @returns {Promise<boolean>} Resolves to true if the user is authorized for the route, otherwise false.
 */
export async function isUserAuthorizedForRoute(
  role: Role,
  claims: ClaimType[],
  userGroupId: number,
  route: string,
  merchant: string
): Promise<boolean> {
  const segments = route.split("/");
  let isAuthorized = false;
  let segmentMap = routeAuthorizationMap;

  for (const segment of segments) {
    if (segmentMap.size === 0) {
      return isAuthorized;
    }

    const currentRouteMap = segmentMap.has(segment)
      ? segmentMap.get(segment)
      : segmentMap.has("[id]")
        ? segmentMap.get("[id]")
        : null;

    if (!currentRouteMap) {
      return isAuthorized;
    } else {
      isAuthorized = await currentRouteMap.authorized(
        role,
        claims,
        merchant,
        userGroupId
      );

      // If any segment in the route is not authorized, the entire route is not authorized
      if (!isAuthorized) {
        return false;
      }
    }

    segmentMap = currentRouteMap.children;
  }

  return isAuthorized;
}
