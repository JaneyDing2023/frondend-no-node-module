import ApiCredentialSearchLoading from "@/components/Management/ApiCredentials/Search/ApiCredentialSearchLoading";
import { valuesToArray } from "@/extensions/MapExtensions";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import CredentialSearchResults from "../../searchResults";

export default async function CredentialsPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<Record<UserSearchParamKeys, string>>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const userSearchParams = new Map<UserSearchParamKeys, string>([
    ["includeInactive", resolvedSearchParams.includeInactive || "false"],
    ["page", resolvedSearchParams.page || "1"],
    ["pageSize", resolvedSearchParams.pageSize || "10"],
    ["searchTerm", resolvedSearchParams.searchTerm || ""],
    [
      "searchType",
      (resolvedSearchParams.searchType as SearchType) || SearchType.Standard,
    ],
  ]);

  return (
    <Suspense
      fallback={<ApiCredentialSearchLoading />}
      key={join(
        "-",
        concat(values(resolvedParams), valuesToArray(userSearchParams))
      )}
    >
      <CredentialSearchResults searchParams={userSearchParams} />
    </Suspense>
  );
}
