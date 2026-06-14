"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { cookies } from "next/headers";
import { create } from "../../../logger";
import {
  impersonatedUserIdKey,
  impersonatedUserNameKey,
} from "./types/ImpersonatedUserKeys";

export const setProfile = async (
  userId: string,
  userName: string
): Promise<void> => {
  const { session, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "setProfile",
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to set profile cookie.");

    return;
  }

  store.set(impersonatedUserIdKey, userId, {
    httpOnly: false,
    secure: true,
  });

  store.set(impersonatedUserNameKey, userName, {
    httpOnly: false,
    secure: true,
  });
};

export const deleteProfile = async () => {
  const store = await cookies();

  store.delete(impersonatedUserIdKey);
  store.delete(impersonatedUserNameKey);
};
