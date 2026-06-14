"use server";

import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { Application } from "@/types/enums/Application";
import { IBaseResponse } from "@/types/IBaseResponse";
import { ILinkMerchantUserResponse } from "@/types/ILinkMerchantUserResponse";
import { LinkUserRequest } from "@/types/LinkUserRequest";
import {
  CreateUserResponse,
  IUser,
  UserCreateEdit,
  UserResponse,
  UserSearchResponse,
} from "@/types/User.types";
import { UserMerchantsResponse } from "@/types/UserMerchantsResponse";
import { MerchantInfo } from "better-auth/types";
import { revalidateTag } from "next/cache";
import { map, pick } from "ramda";
import { v4 } from "uuid";
import { create } from "../../../logger";
import { getServerAuthSession } from "../[locale]/auth/configuration";
import { adminRoles } from "../[locale]/auth/RouteAuthorization";
import { mapImpersonationCookies } from "./ImpersonationCookieMapper";
import { processErrorResponse } from "./ResponseHelpers";
import { IUserResponse, IUserSearchResponse } from "./types/User.types";

export async function getCurrentUser(): Promise<UserResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);

  return await getUser(Number(profile?.userId ?? 0));
}

export async function getUser(userId: number): Promise<UserResponse> {
  const session = await getServerAuthSession();
  const logger = create({
    method: "getUser",
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get user.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get user");

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/userservice/api/user/get`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
          globalTransactionId: v4(),
          application: Application.VirtualTerminal,
          userId,
        }),
        next: {
          tags: [`users/${userId}`],
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting the user resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as IUserResponse;

    logger.info("Completed getting user");

    if (result.isSuccess === false) {
      logger.warn("Getting user was not successful", {
        message: result.returnMessages,
      });

      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages.map((m) => m.messageText).join(", ")
          : "Error occurred while trying to get the user",
      };
    }

    return {
      user: {
        ...result.user,
        password: "",
        confirmPassword: "",
      },
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting user", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get the user",
    };
  }
}

async function searchUsersBase(
  endpoint: string,
  tag: string,
  searchTerm: string,
  userGroupId: number,
  includeInactive: boolean = false,
  pageNumber: string = "1",
  pageSize: string = "10"
): Promise<UserSearchResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: tag,
    userName: session?.user?.userName,
  });

  if (!adminRoles.some((r) => profile?.role === r)) {
    logger.warn("User is not authorized to search users.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info(`Starting search at ${endpoint}`);

  try {
    const response = await fetch(`${process.env.SERVICE_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        globalTransactionId: v4(),
        application: Application.VirtualTerminal,
        searchPattern: searchTerm,
        pageNumber: Number(pageNumber),
        pageSize: Number(pageSize),
        withInactive: includeInactive,
        userGroupIds: [userGroupId],
      }),
      next: {
        tags: [tag],
      },
    });

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Search resulted in an error", { error });
      return { isSuccessful: false, message: error };
    }

    const result = (await response.json()) as IUserSearchResponse;
    logger.info("Completed search");

    if (result.isSuccess === false) {
      logger.warn("Search was not successful", {
        message: result.returnMessages,
      });
      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages.map((m) => m.messageText).join(", ")
          : "Error occurred while trying to perform the search.",
      };
    }

    return {
      users: map(
        pick([
          "userId",
          "firstName",
          "lastName",
          "userName",
          "email",
          "role",
          "isActive",
        ]),
        result.users
      ),
      isSuccessful: true,
      totalCount: result.totalCount,
    };
  } catch (e) {
    logger.error("Error searching", e);
    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to perform the search.",
    };
  }
}

async function advancedSearchUsersBase(
  endpoint: string,
  tag: string,
  firstName: string,
  lastName: string,
  role: string,
  userGroupId: number,
  includeInactive: boolean = false,
  pageNumber: string = "1",
  pageSize: string = "10"
): Promise<UserSearchResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: tag,
    userName: session?.user?.userName,
  });

  if (!adminRoles.some((r) => profile?.role === r)) {
    logger.warn("User is not authorized to search users.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info(`Starting advanced search at ${endpoint}`);

  try {
    const response = await fetch(`${process.env.SERVICE_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        globalTransactionId: v4(),
        application: Application.VirtualTerminal,
        firstName: firstName ?? "",
        lastName: lastName ?? "",
        userGroupId,
        roleId: role ?? "",
        withInactive: includeInactive,
        pageNumber: Number(pageNumber),
        pageSize: Number(pageSize),
      }),
      next: {
        tags: [tag],
      },
    });

    if (!response.ok) {
      const error = await processErrorResponse(response);
      logger.warn("Advanced search resulted in an error", { error });
      return { isSuccessful: false, message: error };
    }

    const result = (await response.json()) as IUserSearchResponse;
    logger.info("Completed advanced search");

    if (result.isSuccess === false) {
      logger.warn("Advanced search was not successful", {
        message: result.returnMessages,
      });
      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages.map((m) => m.messageText).join(", ")
          : "Error occurred while trying to perform the advanced search.",
      };
    }

    return {
      users: map(
        pick([
          "userId",
          "firstName",
          "lastName",
          "userName",
          "email",
          "role",
          "isActive",
        ]),
        result.users
      ),
      isSuccessful: true,
      totalCount: result.totalCount,
    };
  } catch (e) {
    logger.error("Error performing advanced search", e);
    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to perform the advanced search.",
    };
  }
}

export async function searchUsers(
  searchTerm: string,
  userGroupId: number,
  includeInactive: boolean = false,
  pageNumber: string = "1",
  pageSize: string = "10"
): Promise<UserSearchResponse> {
  return searchUsersBase(
    "/userservice/api/user/applicationusers",
    "users",
    searchTerm,
    userGroupId,
    includeInactive,
    pageNumber,
    pageSize
  );
}

export async function advancedSearchUsers(
  firstName: string,
  lastName: string,
  role: string,
  userGroupId: number,
  includeInactive: boolean = false,
  pageNumber: string = "1",
  pageSize: string = "10"
): Promise<UserSearchResponse> {
  return advancedSearchUsersBase(
    "/userservice/api/user/advancedapplicationuserssearch",
    "users",
    firstName,
    lastName,
    role,
    userGroupId,
    includeInactive,
    pageNumber,
    pageSize
  );
}

export async function searchApiCredentials(
  searchTerm: string,
  userGroupId: number,
  includeInactive: boolean = false,
  pageNumber: string = "1",
  pageSize: string = "10"
): Promise<UserSearchResponse> {
  return searchUsersBase(
    "/userservice/api/user/apicredentials",
    "apicredentials",
    searchTerm,
    userGroupId,
    includeInactive,
    pageNumber,
    pageSize
  );
}

export async function advancedSearchApiCredentials(
  firstName: string,
  lastName: string,
  role: string,
  userGroupId: number,
  includeInactive: boolean = false,
  pageNumber: string = "1",
  pageSize: string = "10"
): Promise<UserSearchResponse> {
  return advancedSearchUsersBase(
    "/userservice/api/user/advancedapiuserssearch",
    "users",
    firstName,
    lastName,
    role,
    userGroupId,
    includeInactive,
    pageNumber,
    pageSize
  );
}

export async function getUserMerchants(): Promise<UserMerchantsResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "getUserMerchants",
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to get the user's merchants.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting get user merchants");

  try {
    const response = await fetch(
      `${process.env.VTPLUS_BASE_API_URL}/user/merchants`,
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Getting user merchants resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as MerchantInfo[];

    logger.info("Completed getting user merchants");

    return {
      merchants: result.map((r) => ({
        name: r.name,
        friendlyName: r.friendlyName,
        id: r.id,
      })),
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error getting user merchants", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to get the user's merchants",
    };
  }
}

export async function linkExistingProfile(
  request: LinkUserRequest
): Promise<ILinkMerchantUserResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const logger = create({
    method: "linkExistingProfile",
    userName: session?.user?.userName,
  });

  if (!session) {
    logger.warn("User is not authorized to link existing profile.");

    return {
      isSuccessful: false,
      statusCode: "Not Authorized",
    };
  }

  logger.info("Starting link existing profile", {
    userToLink: request.userToLink.userId,
    mainUser: request.mainUser.userId,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/UserService/api/User/LinkMerchantUser`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
        body: JSON.stringify(request),
      }
    );

    if (!response.ok) {
      logger.warn("linking existing profile resulted in an error.", {
        status: response.statusText,
      });

      return {
        isSuccessful: false,
        statusCode: response.statusText,
      };
    }

    const result: ILinkMerchantUserResponse = await response.json();

    if (result.statusCode !== "OK") {
      logger.warn(
        "linking existing profile was not successful.",
        result.statusCode
      );

      return {
        isSuccessful: false,
        returnMessages: result.hasMessage ? result.returnMessages : [],
        statusCode: result.statusCode,
      };
    }

    logger.info("Completed linking existing profile.");

    return {
      isSuccessful: true,
      userIdentity: result.userIdentity,
    };
  } catch (e) {
    logger.error("Error linking existing profile.", e);

    return {
      isSuccessful: false,
    };
  }
}

export async function insertUser(
  user: UserCreateEdit
): Promise<CreateUserResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "insertUser",
    userName: profile?.userName ?? "",
  });

  if (!adminRoles.some((r) => profile?.role === r)) {
    logger.warn("User is not authorized to create a user.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  const transformedMerchants =
    user.assignedMerchantIds?.map((merchantId) => ({
      merchantId: Number(merchantId),
    })) || [];

  const request = {
    globalTransactionId: v4(),
    application: "VirtualTerminal",
    user: {
      firstName: user.firstName,
      middleName: user.middleName,
      lastName: user.lastName,
      userName: user.userName,
      email: user.email,
      emailConfirmed: true,
      isActive: true,
      isLockedOut: false,
      role: user.role,
      userGroupId: user.userGroupId,
      userCredentials: {
        userName: user.userName,
        role: user.role,
        password: user.password,
      },
      claims: user.claims,
      assignedMerchants: transformedMerchants,
    },
    credentials: {
      username: profile?.userName ?? "",
    },
  };

  logger.info("Starting insert User", {
    request,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/UserService/api/User/Create`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
        body: JSON.stringify(request),
      }
    );

    const result = await response.json();

    if (result.isSuccess === false) {
      logger.warn("Inserting user was not successful", {
        message: result.returnMessages,
      });

      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages
              .map((m: { messageText: string }) => m.messageText)
              .join(", ")
          : "Error occurred while trying to insert the user",
      };
    }

    logger.info("Completed inserting User", { userId: result.userId });

    revalidateTag("users", "max");

    return {
      userId: result.userId,
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error inserting User", e, {
      request,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to create the User",
    };
  }
}

export async function updateUser(user: UserCreateEdit): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "updateUser",
    userName: profile?.userName ?? "",
  });

  if (!adminRoles.some((r) => profile?.role === r)) {
    logger.warn("User is not authorized to update a user.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  const transformedMerchants =
    user.assignedMerchantIds?.map((merchantId) => ({
      merchantId: Number(merchantId),
    })) || [];

  const request = {
    globalTransactionId: v4(),
    application: "VirtualTerminal",
    user: {
      userId: user.userId,
      firstName: user.firstName,
      middleName: user.middleName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      userGroupId: user.userGroupId,
      userCredentials: {
        role: user.role,
        password: user.password,
      },
      linkedUsers: [],
      claims: user.claims,
      assignedMerchants: transformedMerchants,
    },
    credentials: {
      username: profile?.userName ?? "",
    },
  };

  logger.info("Starting update User", {
    request,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/UserService/api/User/Update`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
        body: JSON.stringify(request),
      }
    );

    const result = await response.json();

    if (result.isSuccess === false) {
      logger.warn("Updating user was not successful", {
        message: result.returnMessages,
      });

      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages
              .map((m: { messageText: string }) => m.messageText)
              .join(", ")
          : "Error occurred while trying to update the user",
      };
    }

    logger.info("Completed updating User", { userId: user.userId });

    revalidateTag(`users/${user.userId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error updating User", e, {
      request,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to update the User",
    };
  }
}

export async function unlockUser(userId: number): Promise<IBaseResponse> {
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "unlockUser",
    userName: profile?.userName ?? "",
  });

  if (!adminRoles.some((r) => profile?.role === r)) {
    logger.warn("User is not authorized to unlock a user.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  logger.info("Starting unlock user");

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/userservice/api/user/unlock`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
          globalTransactionId: v4(),
          application: Application.VirtualTerminal,
          userIdentifier: {
            userId,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await processErrorResponse(response);

      logger.warn("Unlocking the user resulted in an error", {
        error,
      });

      return {
        isSuccessful: false,
        message: error,
      };
    }

    const result = (await response.json()) as IUserResponse;

    logger.info("Completed Unlock user");

    if (result.isSuccess === false) {
      logger.warn("Unlocking user was not successful", {
        message: result.returnMessages,
      });

      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages.map((m) => m.messageText).join(", ")
          : "Error occurred while trying to unlock the user",
      };
    }

    revalidateTag(`users/${userId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error unlocking user", e);

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to unlock the user",
    };
  }
}

export async function activateUser(user: IUser): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "activateUser",
    userName: profile?.userName ?? "",
  });

  if (!adminRoles.some((r) => profile?.role === r)) {
    logger.warn("User is not authorized to activate a user.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  const request = {
    globalTransactionId: v4(),
    application: "VirtualTerminal",
    user: {
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: true,
      userGroupId: user.userGroupId,
      userCredentials: {
        role: user.role,
      },
      linkedUsers: [],
      claims: user.claims,
      assignedMerchants: [],
    },
    credentials: {
      username: profile?.userName ?? "",
    },
  };

  logger.info("Starting activate User", {
    request,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/UserService/api/User/Update`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
        body: JSON.stringify(request),
      }
    );

    const result = await response.json();

    if (result.isSuccess === false) {
      logger.warn("Activating user was not successful", {
        message: result.returnMessages,
      });

      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages
              .map((m: { messageText: string }) => m.messageText)
              .join(", ")
          : "Error occurred while trying to activate the user",
      };
    }

    logger.info("Completed activating User", { userId: user.userId });

    revalidateTag(`users/${user.userId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error activating User", e, {
      request,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to activate the User",
    };
  }
}

export async function deactivateUser(user: IUser): Promise<IBaseResponse> {
  const { session, token, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const logger = create({
    method: "deactivateUser",
    userName: profile?.userName ?? "",
  });

  if (!adminRoles.some((r) => profile?.role === r)) {
    logger.warn("User is not authorized to deactivate a user.");

    return {
      isSuccessful: false,
      message: "Not Authorized",
    };
  }

  const request = {
    globalTransactionId: v4(),
    application: "VirtualTerminal",
    user: {
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: false,
      userGroupId: user.userGroupId,
      userCredentials: {
        role: user.role,
      },
      linkedUsers: [],
      claims: user.claims,
      assignedMerchants: [],
    },
    credentials: {
      username: profile?.userName ?? "",
    },
  };

  logger.info("Starting deactivate User", {
    request,
  });

  try {
    const response = await fetch(
      `${process.env.SERVICE_BASE_URL}/UserService/api/User/Update`,
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token.accessToken}`,
          Cookie: mapImpersonationCookies(store),
        },
        method: "POST",
        body: JSON.stringify(request),
      }
    );

    const result = await response.json();

    if (result.isSuccess === false) {
      logger.warn("Deactivating user was not successful", {
        message: result.returnMessages,
      });

      return {
        isSuccessful: false,
        message: result.hasMessage
          ? result.returnMessages
              .map((m: { messageText: string }) => m.messageText)
              .join(", ")
          : "Error occurred while trying to deactivate the user",
      };
    }

    logger.info("Completed deactivating User", { userId: user.userId });

    revalidateTag(`users/${user.userId}`, "max");

    return {
      isSuccessful: true,
    };
  } catch (e) {
    logger.error("Error deactivating User", e, {
      request,
    });

    return {
      isSuccessful: false,
      message:
        e instanceof Error
          ? e.message
          : "Error occurred while trying to deactivate the User",
    };
  }
}
