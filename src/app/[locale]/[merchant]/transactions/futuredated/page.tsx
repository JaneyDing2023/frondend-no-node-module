import FutureDatedTransactionsLoading from "@/components/Transaction/FutureDated/Search/FutureDatedTransacationsLoading";
import { valuesToArray } from "@/extensions/MapExtensions";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { FutureDatedTransactionSearchParamKeys } from "@/types/searchParams/FutureDatedTransactionSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import FutureDatedTransactionSearchResults from "./searchResults";

export default async function FutureDatedTransactionsPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<
    Partial<Record<FutureDatedTransactionSearchParamKeys, string>>
  >;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const transactionSearchParams = new Map<
    FutureDatedTransactionSearchParamKeys,
    string
  >([
    ["amountMax", resolvedSearchParams.amountMax || ""],
    ["amountMin", resolvedSearchParams.amountMin || ""],
    ["billTypeName", resolvedSearchParams.billTypeName || ""],
    ["id1", resolvedSearchParams.id1 || ""],
    ["id2", resolvedSearchParams.id2 || ""],
    ["id3", resolvedSearchParams.id3 || ""],
    ["id4", resolvedSearchParams.id4 || ""],
    ["accountNumber", resolvedSearchParams.accountNumber || ""],
    ["payorLastName", resolvedSearchParams.payorLastName || ""],
    ["page", resolvedSearchParams.page || "1"],
    ["pageSize", resolvedSearchParams.pageSize || "10"],
    ["searchTerm", resolvedSearchParams.searchTerm || ""],
    [
      "searchType",
      (resolvedSearchParams.searchType as SearchType) || SearchType.Standard,
    ],
    ["transactionDate", resolvedSearchParams.transactionDate || ""],
    ["id", resolvedSearchParams.id || ""],
  ]);

  return (
    <Suspense
      fallback={<FutureDatedTransactionsLoading />}
      key={join(
        "-",
        concat(values(resolvedParams), valuesToArray(transactionSearchParams))
      )}
    >
      <FutureDatedTransactionSearchResults
        merchant={resolvedParams.merchant}
        searchParams={transactionSearchParams}
      />
    </Suspense>
  );
}
