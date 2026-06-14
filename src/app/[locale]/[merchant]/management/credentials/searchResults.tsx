import { getServerAuthSession } from "@/app/[locale]/auth/configuration";
import { getUser, searchApiCredentials } from "@/app/api/UserActions";
import ApiCredentialSearch from "@/components/Management/ApiCredentials/Search/ApiCredentialSearch";
import ApiCredentialSearchHeader from "@/components/Management/ApiCredentials/Search/ApiCredentialSearchHeader";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";

export default async function CredentialSearchResults({
  searchParams,
}: {
  searchParams: ReadonlyMap<UserSearchParamKeys, string>;
}) {
  const session = await getServerAuthSession();
  const user = await getUser(Number(session?.user?.userId ?? 0));
  const response = await searchApiCredentials(
    searchParams.get("searchTerm") ?? "",
    user.isSuccessful ? user.user.userGroupId : 0,
    searchParams.get("includeInactive") === "true",
    searchParams.get("page") ?? "1",
    searchParams.get("pageSize") ?? "10"
  );

  return (
    <ApiCredentialSearchHeader>
      <ApiCredentialSearch
        searchResponse={response}
        searchParams={searchParams}
      />
    </ApiCredentialSearchHeader>
  );
}
