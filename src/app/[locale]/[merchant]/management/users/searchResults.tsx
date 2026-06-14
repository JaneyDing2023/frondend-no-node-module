import { getServerAuthSession } from "@/app/[locale]/auth/configuration";
import {
  advancedSearchUsers,
  getUser,
  searchUsers,
} from "@/app/api/UserActions";
import UserSearch from "@/components/Management/User/Search/UserSearch";
import UserSearchHeader from "@/components/UserSearchHeader/UserSearchHeader";
import { SearchType } from "@/types/SearchType";
import { UserSearchResponse } from "@/types/User.types";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";

async function getUsers(
  userGroupId: number,
  searchParams: ReadonlyMap<UserSearchParamKeys, string>
): Promise<UserSearchResponse> {
  const searchType = searchParams.get("searchType") ?? SearchType.Standard;

  switch (searchType) {
    case SearchType.Advanced:
      return await advancedSearchUsers(
        searchParams.get("firstName") ?? "",
        searchParams.get("lastName") ?? "",
        searchParams.get("role") ?? "",
        userGroupId,
        searchParams.get("includeInactive") === "true",
        searchParams.get("page") ?? "1",
        searchParams.get("pageSize") ?? "10"
      );

    default:
      return await searchUsers(
        searchParams.get("searchTerm") ?? "",
        userGroupId,
        searchParams.get("includeInactive") === "true",
        searchParams.get("page") ?? "1",
        searchParams.get("pageSize") ?? "10"
      );
  }
}

export default async function UserSearchResults({
  searchParams,
}: {
  searchParams: ReadonlyMap<UserSearchParamKeys, string>;
}) {
  const session = await getServerAuthSession();
  const user = await getUser(Number(session?.user?.userId ?? 0));
  const response = await getUsers(
    user.isSuccessful ? user.user.userGroupId : 0,
    searchParams
  );

  return (
    <UserSearchHeader>
      <UserSearch searchResponse={response} searchParams={searchParams} />
    </UserSearchHeader>
  );
}
