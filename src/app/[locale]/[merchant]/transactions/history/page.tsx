import { valuesToArray } from "@/extensions/MapExtensions";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { TransactionSearchParamKeys } from "@/types/searchParams/TransactionSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { concat, join, values } from "ramda";
import { Suspense } from "react";
import TransactionHistoryLoading from "../../../../../components/Transaction/History/TransactionHistoryLoading";
import TransactionSearchResults from "./searchResults";

export default async function TransactionHistoryPage({
  params,
  searchParams,
}: {
  params: Promise<MerchantRoute>;
  searchParams: Promise<{
    amountMax?: string;
    amountMin?: string;
    billTypeName?: string;
    id1?: string;
    id2?: string;
    id3?: string;
    id4?: string;
    maskedAccountNumber?: string;
    payorLastName?: string;
    nextPageToken?: string;
    previousPageToken?: string;
    pageSize?: string;
    searchTerm?: string;
    searchType?: string;
    transactionDate?: string;
    transactionId?: string;
  }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const transactionSearchParams = new Map<TransactionSearchParamKeys, string>([
    ["amountMax", resolvedSearchParams.amountMax || ""],
    ["amountMin", resolvedSearchParams.amountMin || ""],
    ["billTypeName", resolvedSearchParams.billTypeName || ""],
    ["id1", resolvedSearchParams.id1 || ""],
    ["id2", resolvedSearchParams.id2 || ""],
    ["id3", resolvedSearchParams.id3 || ""],
    ["id4", resolvedSearchParams.id4 || ""],
    ["maskedAccountNumber", resolvedSearchParams.maskedAccountNumber || ""],
    ["payorLastName", resolvedSearchParams.payorLastName || ""],
    ["nextPageToken", resolvedSearchParams.nextPageToken || ""],
    ["previousPageToken", resolvedSearchParams.previousPageToken || ""],
    ["pageSize", resolvedSearchParams.pageSize || "10"],
    ["searchTerm", resolvedSearchParams.searchTerm || ""],
    [
      "searchType",
      (resolvedSearchParams.searchType as SearchType) || SearchType.Standard,
    ],
    ["transactionDate", resolvedSearchParams.transactionDate || ""],
    ["transactionId", resolvedSearchParams.transactionId || ""],
  ]);

  return (
    <Suspense
      fallback={<TransactionHistoryLoading />}
      key={join(
        "-",
        concat(values(resolvedParams), valuesToArray(transactionSearchParams))
      )}
    >
      <TransactionSearchResults
        merchant={resolvedParams.merchant}
        searchParams={transactionSearchParams}
      />
    </Suspense>
  );
}
