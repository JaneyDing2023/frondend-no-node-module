"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { INavigationLink } from "@/types/NavigationLink";
import { Role } from "@/types/enums/Role";
import { isUserAuthorizedForRoute } from "../[locale]/auth/RouteAuthorization";

//When adding new links make sure to also add the route to each of the roles specified in the roleAccessMap
const navLinks: INavigationLink[] = [
  {
    title: "Dashboard",
    route: "",
    icon: "fa-regular fa-house",
  },
  {
    title: "Transactions",
    route: "transactions",
    icon: "fa-regular fa-money-bill-transfer",
  },
  {
    title: "Customers",
    route: "customers",
    icon: "fa-regular fa-users",
  },
  {
    title: "Management",
    route: "management",
    icon: "fa-regular fa-tasks-alt",
  },
];

export async function getNavigationLinks(
  merchant: string
): Promise<INavigationLink[]> {
  const { session, store } = await getApiAuthorizationDetails();

  if (!session || !session.user) {
    return [];
  }

  const profile = getEffectiveUserProfile(store, session);
  const results = await Promise.all(
    navLinks.map(async (item) => {
      return await isUserAuthorizedForRoute(
        profile?.role ?? Role.None,
        profile?.claims ?? [],
        profile?.userGroupId ?? 0,
        item.route,
        merchant
      );
    })
  );

  return navLinks.filter((_, i) => results[i]);
}
