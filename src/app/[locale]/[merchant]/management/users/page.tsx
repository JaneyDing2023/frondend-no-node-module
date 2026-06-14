import UserSearchLoading from "@/components/Management/User/Search/UserSearchLoading";
import VegaSkeletonWrapper from "@/components/Wrappers/VegaSkeletonWrapper/VegaSkeletonWrapper";
import { valuesToArray } from "@/extensions/MapExtensions";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import UserSearchResults from "./searchResults";

export default async function ManageUsersPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<Record<UserSearchParamKeys, string>>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const userSearchParams = new Map<UserSearchParamKeys, string>([
    ["firstName", resolvedSearchParams.firstName || ""],
    ["lastName", resolvedSearchParams.lastName || ""],
    ["role", resolvedSearchParams.role || ""],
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
      fallback={
        <UserSearchLoading
          newButtonSlot={
            <VegaSkeletonWrapper
              animated={true}
              type="ellipse"
              height="40px"
              width="145px"
            />
          }
        />
      }
      key={join(
        "-",
        concat(values(resolvedParams), valuesToArray(userSearchParams))
      )}
    >
      <UserSearchResults searchParams={userSearchParams} />
    </Suspense>
  );
}
